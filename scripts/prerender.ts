import fs from "node:fs";
import path from "node:path";
import { PassThrough } from "node:stream";
import React from "react";
import { HelmetProvider } from "react-helmet-async";
import { dehydrate } from "@tanstack/react-query";
import { renderToPipeableStream } from "react-dom/server";
import { App, queryClient } from "../dist-server/entry-server.js";

const dist = path.resolve("dist");
const serverRoutes = path.resolve("dist-server/entry-server.js");
const baseDocument = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const xml = fs.readFileSync(path.join(dist, "sitemap.xml"), "utf8");
const routes = [...new Set([...xml.matchAll(/<loc>https:\/\/(?:www\.)?twinblueprint\.com([^<]*)<\/loc>/g)].map((m) => decodeURIComponent(m[1] || "/")))];
const excluded = /^\/(?:crm|dashboard|admin|login)(?:\/|$)/i;
const apiBase = process.env.VITE_API_BASE_URL || process.env.VITE_API_URL || "https://twinblueprint-server.onrender.com/api";

if (!fs.existsSync(serverRoutes)) throw new Error(`Missing SSR bundle: ${serverRoutes}`);

function helmetMarkup(helmet: any): string {
  return [helmet.title.toString(), helmet.meta.toString(), helmet.link.toString(), helmet.script.toString()].filter(Boolean).join("\n");
}

async function requestApi(pathname: string): Promise<any> {
  const response = await fetch(`${apiBase}${pathname}`);
  if (!response.ok) throw new Error(`API request failed (${response.status}): ${pathname}`);
  const payload = await response.json() as { success: boolean; data?: unknown; message?: string };
  if (!payload.success) throw new Error(payload.message || `API request failed: ${pathname}`);
  return payload.data;
}

async function primeRouteData(url: string) {
  queryClient.clear();
  if (url === "/blog") {
    const query = "?page=1&limit=10";
    const [articles, featured, categories] = await Promise.all([
      requestApi(`/articles${query}`), requestApi(`/articles?page=1&limit=3`), requestApi("/articles/categories"),
    ]);
    queryClient.setQueryData(["articles", { page: 1, limit: 10, category: undefined }], articles);
    queryClient.setQueryData(["articles", "featured", 3, undefined], featured);
    queryClient.setQueryData(["article-categories"], categories);
  } else if (url === "/case-studies") {
    queryClient.setQueryData(["articles", { page: 1, limit: 3 }], await requestApi("/articles?page=1&limit=3"));
  } else if (url.startsWith("/blog/")) {
    const slug = url.slice("/blog/".length);
    queryClient.setQueryData(["article", slug], await requestApi(`/articles/${encodeURIComponent(slug)}`));
  }
}

async function renderRoute(url: string): Promise<{ html: string; head: string }> {
  (globalThis as any).__PRERENDER_PATH__ = url;
  await primeRouteData(url);
  const helmetContext: { helmet?: any } = {};
  return new Promise((resolve, reject) => {
    let body = "";
    let didError = false;
    let stream: ReturnType<typeof renderToPipeableStream>;
    stream = renderToPipeableStream(
      React.createElement(HelmetProvider, { context: helmetContext }, React.createElement(App)),
      {
        onAllReady() {
          const output = new PassThrough();
          output.on("data", (chunk) => { body += chunk.toString(); });
          output.on("end", () => {
            if (didError) return reject(new Error(`React reported a render error for ${url}`));
            resolve({ html: body, head: helmetMarkup(helmetContext.helmet) });
          });
          stream.pipe(output);
        },
        onShellError: reject,
        onError(error) { didError = true; console.error(`SSR error on ${url}:`, error); },
      },
    );
  });
}

function inject(document: string, head: string, body: string): string {
  const cleanedHead = document.replace(/\s*<title(?:\s[^>]*)?>[\s\S]*?<\/title>/i, "")
    .replace(/\s*<meta\s+data-rh="true"[^>]*>/gi, "")
    .replace(/\s*<link\s+data-rh="true"[^>]*>/gi, "")
    .replace(/\s*<script\s+data-rh="true"[^>]*>[\s\S]*?<\/script>/gi, "");
  return cleanedHead.replace("</head>", `${head}\n</head>`).replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

for (const route of routes) {
  if (excluded.test(route)) continue;
  try {
    const { html, head } = await renderRoute(route);
    const state = JSON.stringify(dehydrate(queryClient)).replace(/</g, "\\u003c");
    const output = path.join(dist, route === "/" ? "index.html" : `${route.replace(/^\//, "")}/index.html`);
    fs.mkdirSync(path.dirname(output), { recursive: true });
    const rendered = inject(baseDocument, head, html).replace('<div id="root">', `<script>window.__PRERENDER_QUERY_STATE__=${state}</script><div id="root">`);
    fs.writeFileSync(output, rendered);
    console.log(`Prerendered ${route}`);
  } catch (error) {
    console.error(`Failed to prerender ${route}:`, error);
    process.exitCode = 1;
  }
}

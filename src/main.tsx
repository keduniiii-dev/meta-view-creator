import { createRoot, hydrateRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { hydrate } from "@tanstack/react-query";
import App, { queryClient } from "./App.tsx";
import "./index.css";

const prerenderState = (window as Window & { __PRERENDER_QUERY_STATE__?: unknown }).__PRERENDER_QUERY_STATE__;
if (prerenderState) {
  hydrate(queryClient, prerenderState as any);
  hydrateRoot(document.getElementById("root")!, <HelmetProvider><App /></HelmetProvider>);
} else {
  createRoot(document.getElementById("root")!).render(<HelmetProvider><App /></HelmetProvider>);
}

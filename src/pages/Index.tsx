import { Helmet } from "react-helmet-async";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ProblemSection from "@/components/ProblemSection";
import SolutionSection from "@/components/SolutionSection";
import BuiltForSection from "@/components/BuiltForSection";
import IndustriesSection from "@/components/IndustriesSection";
import CaseStudiesSection from "@/components/CaseStudiesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import CTASection from "@/components/CTASection";
import PageNav from "@/components/PageNav";
import { BASE_URL } from "@/lib/constants";
import { ORGANIZATION_SCHEMA, WEBSITE_SCHEMA, getWebPageSchema, getVideoObjectSchema } from "@/lib/seo";

const Index = () => {
  return (
    <>
      <Helmet defer={false}>
        <title>Digital Twin & Architectural Visualisation | Twinblueprint</title>
        <meta
          name="description"
          content="Twinblueprint creates interactive Digital Twins, architectural visualisations and immersive property tours for construction, infrastructure and planning teams."
        />
        <link rel="canonical" href={`${BASE_URL}/`} />
        <meta property="og:title" content="Digital Twin & Architectural Visualisation | Twinblueprint" />
        <meta
          property="og:description"
          content="Interactive Digital Twins and architectural visualisation that help project teams explain designs, secure approvals and align stakeholders."
        />
        <meta property="og:url" content={`${BASE_URL}/`} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={`${BASE_URL}/og-image.jpg`} />
        <meta name="twitter:image" content={`${BASE_URL}/og-image.jpg`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Digital Twin & Architectural Visualisation | Twinblueprint" />
        <meta name="twitter:description" content="Interactive Digital Twins and architectural visualisation for construction, infrastructure and planning teams." />
        <script type="application/ld+json">{JSON.stringify(WEBSITE_SCHEMA)}</script>
        <script type="application/ld+json">{JSON.stringify(ORGANIZATION_SCHEMA)}</script>
        <script type="application/ld+json">{JSON.stringify(getWebPageSchema("Digital Twin and Architectural Visualisation", `${BASE_URL}/`, "Interactive Digital Twins and architectural visualisation for construction, infrastructure and planning teams."))}</script>
        <script type="application/ld+json">{JSON.stringify(getVideoObjectSchema({
          name: "Twinblueprint case studies video",
          description: "Measurable outcomes on live development and infrastructure projects with Digital Twin and immersive visualisation.",
          thumbnailUrl: `${BASE_URL}/og-image.jpg`,
          contentUrl: `${BASE_URL}/assets/videos/twinblueprintvid.mp4`,
          uploadDate: "2026-01-01",
        }))}</script>
      </Helmet>
      <Navbar />
      <main>
        <HeroSection />
        <ProblemSection />
        <SolutionSection />
        <BuiltForSection />
        <IndustriesSection />
        <CaseStudiesSection />
        <HowItWorksSection />
        <CTASection />
      </main>
      <PageNav />
    </>
  );
};

export default Index;

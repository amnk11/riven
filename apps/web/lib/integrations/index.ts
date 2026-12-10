export type FrameworkId = "nextjs" | "react" | "webflow" | "framer" | "html";

export interface IntegrationConfig {
  id: FrameworkId;
  name: string;
  slug: string;
  title: string;
  description: string;
  heroHeadline: string;
  heroSubcopy: string;
  setupSteps: { title: string; content: string }[];
  codeSnippet: { language: string; code: string };
  logoSvg: string; // Not strictly needed, we can just use icons
}

export const INTEGRATIONS: Record<FrameworkId, IntegrationConfig> = {
  nextjs: {
    id: "nextjs",
    name: "Next.js",
    slug: "nextjs-form-builder",
    title: "Embed Forms in Next.js | Riven",
    description: "Learn how to embed Riven forms natively in Next.js App Router and Pages Router. Zero-dependency, lightweight iframe component.",
    heroHeadline: "Next.js Form Integration",
    heroSubcopy: "Drop Riven into your Next.js application without installing heavy SDKs. Works perfectly with the App Router, Server Components, and Client Components.",
    setupSteps: [
      {
        title: "1. Create your form",
        content: "Build your form in the Riven dashboard and publish it to get your unique form ID."
      },
      {
        title: "2. Create the Embed Component",
        content: "Use the native Next.js/React standard iframe tag. Since Riven forms auto-resize, you can set a minHeight to prevent layout shifts before hydration."
      },
      {
        title: "3. Listen for postMessage Events (Optional)",
        content: "Use a useEffect hook to listen for 'RIVEN_SUBMIT' events to trigger conversions in Next.js."
      }
    ],
    codeSnippet: {
      language: "tsx",
      code: `// components/RivenEmbed.tsx
"use client"; // Only needed if listening to window events

export function RivenEmbed({ formId }: { formId: string }) {
  return (
    <iframe
      src={\`https://rivenforms.in/form/\${formId}?embed=true\`}
      width="100%"
      height="460"
      loading="lazy"
      style={{
        border: 0,
        borderRadius: "16px",
        overflow: "hidden",
        width: "100%",
        minHeight: "460px",
      }}
      title="Riven Form"
      allowFullScreen
    />
  );
}`
    },
    logoSvg: "nextjs"
  },
  react: {
    id: "react",
    name: "React",
    slug: "react-form-builder",
    title: "React Form Integration & Embeds | Riven",
    description: "The easiest way to add custom forms to your React application. Seamless embedding, zero dependencies, and native event callbacks.",
    heroHeadline: "React Form Integration",
    heroSubcopy: "Don't waste time building form state, validation, and layout from scratch. Embed a Riven form in React using a standard component.",
    setupSteps: [
      {
        title: "1. Copy your form URL",
        content: "Publish your Riven form and grab the embed URL."
      },
      {
        title: "2. Add the component to your React tree",
        content: "Paste the iframe component directly into your React codebase."
      }
    ],
    codeSnippet: {
      language: "jsx",
      code: `export default function ContactSection() {
  return (
    <div className="contact-wrapper">
      <iframe
        src="https://rivenforms.in/form/YOUR_FORM_ID?embed=true"
        width="100%"
        height="460"
        loading="lazy"
        style={{ border: 0, borderRadius: "16px", width: "100%", minHeight: "460px" }}
      />
    </div>
  );
}`
    },
    logoSvg: "react"
  },
  webflow: {
    id: "webflow",
    name: "Webflow",
    slug: "webflow-form-alternative",
    title: "Webflow Form Builder Alternative | Riven",
    description: "Bypass Webflow's form limitations and CMS plan requirements. Embed beautiful, conversational Riven forms directly into your Webflow site.",
    heroHeadline: "Webflow Form Alternative",
    heroSubcopy: "Webflow native forms are basic and require higher-tier plans for file uploads. Riven lets you embed advanced branching forms straight into Webflow via an HTML Embed block.",
    setupSteps: [
      {
        title: "1. Add an Embed Element in Webflow",
        content: "Open your Webflow Designer, open the Add Elements panel (A), and drag an 'Embed' component into your layout."
      },
      {
        title: "2. Paste the Riven HTML",
        content: "Copy the standard HTML iframe snippet from your Riven dashboard and paste it into the Webflow code editor."
      },
      {
        title: "3. Publish to preview",
        content: "Webflow scripts (like custom height scaling) run on published sites, so hit Publish to see the form auto-resize correctly."
      }
    ],
    codeSnippet: {
      language: "html",
      code: `<!-- Drop this into your Webflow Embed Block -->
<iframe
  src="https://rivenforms.in/form/YOUR_FORM_ID?embed=true"
  width="100%"
  height="460"
  loading="lazy"
  frameborder="0"
  style="border:0;border-radius:16px;overflow:hidden;width:100%;min-height:460px;"
  title="Riven Form">
</iframe>`
    },
    logoSvg: "webflow"
  },
  framer: {
    id: "framer",
    name: "Framer",
    slug: "framer-form-embed",
    title: "Embed Forms in Framer | Riven",
    description: "Add custom interactive forms to your Framer sites instantly using Riven's iframe embed.",
    heroHeadline: "Framer Form Embed",
    heroSubcopy: "Framer sites look incredible, but building complex forms requires custom code overrides. Riven gives you beautiful, production-ready forms that drop right into Framer.",
    setupSteps: [
      {
        title: "1. Insert an Embed Component",
        content: "In Framer, go to Insert > Utility > Embed and drag it onto your canvas."
      },
      {
        title: "2. Set the Embed Type to URL or HTML",
        content: "You can either paste your raw Riven form link (URL mode) or paste the full iframe snippet (HTML mode) for better border-radius control."
      },
      {
        title: "3. Adjust sizing",
        content: "Set the Framer embed component's width to 'Fill' (100%) and height to 'Auto' to let Riven's responsive layout breathe."
      }
    ],
    codeSnippet: {
      language: "html",
      code: `<!-- Framer HTML Embed Snippet -->
<iframe
  src="https://rivenforms.in/form/YOUR_FORM_ID?embed=true"
  width="100%"
  height="100%"
  frameborder="0"
  style="border:0;background:transparent;"
  title="Riven Form">
</iframe>`
    },
    logoSvg: "framer"
  },
  html: {
    id: "html",
    name: "HTML / Vanilla JS",
    slug: "html-form-builder",
    title: "Static HTML Form Builder | Riven",
    description: "Embed forms into any static HTML website without writing a backend server or setting up PHP form scripts.",
    heroHeadline: "Static HTML Form Builder",
    heroSubcopy: "Forget about writing backend validation, setting up SMTP servers, or dealing with spam bots. Drop a Riven iframe into your HTML file, and we handle the rest.",
    setupSteps: [
      {
        title: "1. Paste the iframe",
        content: "Drop the iframe anywhere in your <body>."
      },
      {
        title: "2. Listen to events",
        content: "Optionally, add a standard JavaScript event listener to track when a user submits the form."
      }
    ],
    codeSnippet: {
      language: "html",
      code: `<!-- Standard HTML Embed -->
<div class="form-container">
  <iframe
    src="https://rivenforms.in/form/YOUR_FORM_ID?embed=true"
    width="100%"
    height="460"
    loading="lazy"
    frameborder="0"
    style="border:0;border-radius:16px;overflow:hidden;width:100%;min-height:460px;"
    title="Riven Form">
  </iframe>
</div>

<script>
  window.addEventListener("message", (event) => {
    if (event.data?.type === "RIVEN_SUBMIT") {
      console.log("User successfully submitted the form!");
    }
  });
</script>`
    },
    logoSvg: "html"
  }
};

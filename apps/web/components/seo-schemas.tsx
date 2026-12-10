export function SoftwareApplicationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Riven",
    "url": "https://rivenforms.in",
    "image": "https://rivenforms.in/og-image.png",
    "operatingSystem": "Web",
    "applicationCategory": "BusinessApplication",
    "description":
      "Design-led form studio with 9 bespoke themes, visual logic branching, and classic or step-by-step rendering.",
    "author": {
      "@type": "Organization",
      "name": "Riven",
      "url": "https://rivenforms.in",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Riven",
    "url": "https://rivenforms.in",
    "logo": "https://rivenforms.in/riven-logo.webp",
    "sameAs": [
      "https://github.com/amnk11/trpc-monorepo",
      "https://x.com/amanlogs",
      "https://www.linkedin.com/in/kumaraman17/",
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function FAQSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is Riven?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "Riven is a form studio designed for websites that care about aesthetics. It lets you build forms in either classic full-page layouts or conversational step-by-step flows across 9 handcrafted visual themes.",
        },
      },
      {
        "@type": "Question",
        "name": "Do I need coding knowledge to build forms?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "No. You can arrange fields, customize typography and colors, and build branching logic through a visual editor. For developers, embed snippets and postMessage event hooks are available out of the box.",
        },
      },
      {
        "@type": "Question",
        "name": "How do I share or embed my forms?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "Every published form gets an instant share link and downloadable QR code. For websites, drop our responsive iframe snippet into Framer, Webflow, React, or static HTML. The embed automatically adjusts its height.",
        },
      },
      {
        "@type": "Question",
        "name": "What themes and customization options are available?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "Riven includes 9 distinct themes, including Neo-Brutalist, hand-drawn Sketchbook, Editorial Dark, Corporate Boxed, and Developer Terminal. You can switch themes or toggle between classic and conversational layouts in one click.",
        },
      },
      {
        "@type": "Question",
        "name": "How does response data and export work?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "Submissions arrive live in your dashboard. You can review individual answers, view uploaded file attachments, and export all responses to CSV, Excel (.xlsx), or JSON whenever you need.",
        },
      },
      {
        "@type": "Question",
        "name": "Can I edit a form after publishing?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "Yes. Any changes you make to questions, theme styling, or logic update immediately on your published link and embedded iframes without needing to replace embed code.",
        },
      },
      {
        "@type": "Question",
        "name": "How do Riven forms behave on mobile devices?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "All forms and themes are built mobile-first. Inputs, buttons, and step transitions adapt automatically to touchscreen sizes without awkward scaling or clipped views.",
        },
      },
      {
        "@type": "Question",
        "name": "How does branching logic work?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "You can set up conditional rules to show, hide, or skip questions based on prior answers. The visual logic builder supports 10 comparison operators, AND/OR compound conditions, and built-in loop protection.",
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function SecurityFAQSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How do you protect form submissions from spam?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "Form submission routes are protected by a combination of strict Zod runtime schema checks (ensuring input fits exact expected data types) and per-IP submission rate limiting to prevent automated bot scripts from spamming your forms.",
        },
      },
      {
        "@type": "Question",
        "name": "Do you store plain text passwords?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "Never. Riven never stores plain-text passwords. Passwords are securely hashed before storage using the authentication framework's configured password hashing implementation.",
        },
      },
      {
        "@type": "Question",
        "name": "Can third-party sites read my form responses?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "No. All response management APIs require an active, authenticated session verified via authenticatedProcedure context middleware. Furthermore, strict CORS rules reject requests coming from unauthorized web origins.",
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function WebSiteSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Riven",
    "url": "https://rivenforms.in",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function BreadcrumbSchema({ items }: { items: { name: string; item: string }[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.item,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

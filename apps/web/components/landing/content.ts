export const questions = [
  [
    "How do I build a form?",
    "Arrange fields in the visual builder, choose a theme, and publish when the form is ready. You can also begin with a starter template.",
  ],
  [
    "What fields can I add?",
    "Combine short answers, longer project descriptions, choices, ratings and file uploads. For a design brief, ask for a project type first and request reference files later.",
  ],
  [
    "Can I change how people move through the form?",
    "Classic shows the questions together. Conversational mode presents one step at a time. Open Settings in the mobile preview to switch layouts and try a different theme without losing your answers.",
  ],
  [
    "What happens when I create this draft?",
    "Sign up in this tab to open an unpublished project inquiry in your workspace. The draft includes your field choices and branching rules. The step-by-step Landscape design uses the Landscape palette in the Focus layout.",
  ],
  [
    "Can I ask different questions based on an answer?",
    "Yes. Use branching rules to send respondents to different questions based on earlier answers.",
  ],
  [
    "How do people access my published form?",
    "Share its public link or copy the iframe embed into your website. The integrations library includes examples for React, Webflow and other hosts.",
  ],
] as const;

export const routes = {
  Identity: "What should the brand feel like?",
  Website: "What should the site help people do?",
} as const;
export type Project = keyof typeof routes;
export type Theme = "Landscape" | "Sketch" | "Neo";
export const generalQuestion = "What would you like to make?";

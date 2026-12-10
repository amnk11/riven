export type TemplateId =
  | "modern-minimal"
  | "corporate"
  | "typeform-modern"
  | "minimal-float"
  | "dark-command"
  | "sketch"
  | "neo-brutalist"
  | "classic-japanese";

export type FormThemeConfig = {
  id: string;
  name: string;
  templateId?: TemplateId;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  mutedTextColor: string;
  borderColor: string;
  borderRadius: "rounded-none" | "rounded-lg" | "rounded-xl" | "rounded-2xl" | "rounded-3xl" | "rounded-full";
  buttonVariant: "solid" | "gradient" | "pill" | "glass" | "neon" | "elevated" | "outline";
  fontFamily: "Manrope" | "Inter" | "Outfit" | "Roboto" | "Cal Sans" | "Patrick Hand" | "Geist Mono" | "Cormorant Garamond";
  backgroundPattern?: "mesh" | "dots" | "blobs" | "grid" | "waves" | "gradient" | "glow" | "japanese";
  accentBadge?: string;
  headerIcon?: string;
  cardStyle?: "glass" | "bordered" | "elevated" | "minimal" | "floating";
  inputStyle?: "subtle" | "bordered" | "pill" | "glass";
};

export type VisualTemplateMeta = {
  id: TemplateId;
  name: string;
  presentationMode: "classic" | "conversational";
  description: string;
  inspiration: string;
  badge: string;
  isDarkSupported: boolean;
};

export const VISUAL_TEMPLATES: VisualTemplateMeta[] = [
  {
    id: "neo-brutalist",
    name: "Neo-Brutalist",
    presentationMode: "classic",
    description: "High-contrast black borders, hard offset shadows, vibrant yellow accents, and tactile components.",
    inspiration: "NeoBrutalism UI",
    badge: "Trending",
    isDarkSupported: true,
  },
  {
    id: "modern-minimal",
    name: "Modern Minimal",
    presentationMode: "classic",
    description: "Clean whitespace, crisp borders, and balanced typography.",
    inspiration: "Linear & Stripe",
    badge: "Most Popular",
    isDarkSupported: true,
  },
  {
    id: "sketch",
    name: "Sketchbook Hand-Drawn",
    presentationMode: "classic",
    description: "Hand-drawn SVG borders, natural paper grain textures, and handwritten typography.",
    inspiration: "Hand-Drawn Sketch UI",
    badge: "Handwritten",
    isDarkSupported: true,
  },
  {
    id: "corporate",
    name: "Enterprise Corporate",
    presentationMode: "classic",
    description: "Structured boxed containers, clear section dividers, and high-contrast accessible formatting.",
    inspiration: "Clerk & Notion",
    badge: "Enterprise",
    isDarkSupported: true,
  },

  {
    id: "neo-brutalist",
    name: "Neo-Brutalist Focus",
    presentationMode: "conversational",
    description: "High-contrast step cards, tactile buttons, and hard offset shadows.",
    inspiration: "NeoBrutalism UI",
    badge: "Trending",
    isDarkSupported: true,
  },
  {
    id: "typeform-modern",
    name: "Centered Focus",
    presentationMode: "conversational",
    description: "Centered question slider with animated progress indicators and keyboard shortcuts.",
    inspiration: "Typeform & Tally",
    badge: "Interactive",
    isDarkSupported: true,
  },
  {
    id: "minimal-float",
    name: "Aerial Atmospheric",
    presentationMode: "conversational",
    description: "Suspended translucent glass card with display serif typography and celestial accents.",
    inspiration: "Editorial × Japanese Ma × Y2K",
    badge: "Aerial",
    isDarkSupported: true,
  },
  {
    id: "dark-command",
    name: "Dark Command Palette",
    presentationMode: "conversational",
    description: "Monospace CLI aesthetic with colored terminal prompts and sequential command inputs.",
    inspiration: "Raycast & Linear",
    badge: "Developer",
    isDarkSupported: true,
  },
  {
    id: "classic-japanese",
    name: "Classic Japanese",
    presentationMode: "classic",
    description: "Traditional elegant design with ink-wash art, warm ivory paper, and vermilion accents.",
    inspiration: "Japanese Editorial & Art Prints",
    badge: "Premium",
    isDarkSupported: false,
  },
];

/* ── Canonical Theme Presets (Official Riven Design System Tokens) ── */
export const CANONICAL_THEMES: Record<TemplateId, FormThemeConfig> = {
  "neo-brutalist": {
    id: "canonical-neo-brutalist",
    name: "Neo-Brutalist",
    templateId: "neo-brutalist",
    primaryColor: "#FFDC58",
    secondaryColor: "#000000",
    accentColor: "#FFDC58",
    backgroundColor: "#F5F1E8",
    surfaceColor: "#FFFFFF",
    textColor: "#000000",
    mutedTextColor: "#52525B",
    borderColor: "#000000",
    borderRadius: "rounded-none",
    buttonVariant: "solid",
    fontFamily: "Manrope",
    backgroundPattern: "grid",
    accentBadge: "Neo-Brutalist",
    cardStyle: "bordered",
    inputStyle: "bordered",
  },
  sketch: {
    id: "canonical-sketch",
    name: "Sketchbook Hand-Drawn",
    templateId: "sketch",
    primaryColor: "#1c1917",
    secondaryColor: "#383532",
    accentColor: "#f7f4ee",
    backgroundColor: "#f5f2eb",
    surfaceColor: "#fffdf5",
    textColor: "#1c1917",
    mutedTextColor: "#44403c",
    borderColor: "#2b2927",
    borderRadius: "rounded-2xl",
    buttonVariant: "solid",
    fontFamily: "Patrick Hand",
    backgroundPattern: "grid",
    accentBadge: "Hand-Drawn",
    cardStyle: "minimal",
    inputStyle: "bordered",
  },
  "dark-command": {
    id: "canonical-dark-command",
    name: "Dark Command Shell",
    templateId: "dark-command",
    primaryColor: "#05CE91",
    secondaryColor: "#1e293b",
    accentColor: "#05CE91",
    backgroundColor: "#000000",
    surfaceColor: "#0D0F10",
    textColor: "#F1EFEA",
    mutedTextColor: "#94A3B8",
    borderColor: "#1E293B",
    borderRadius: "rounded-lg",
    buttonVariant: "neon",
    fontFamily: "Geist Mono",
    backgroundPattern: "grid",
    accentBadge: "Terminal CLI",
    cardStyle: "bordered",
    inputStyle: "bordered",
  },
  "minimal-float": {
    id: "canonical-minimal-float",
    name: "Aerial Atmospheric",
    templateId: "minimal-float",
    primaryColor: "#18181B",
    secondaryColor: "#F1F5F9",
    accentColor: "#18181B",
    backgroundColor: "#F8FAFC",
    surfaceColor: "rgba(255, 255, 255, 0.85)",
    textColor: "#0F172A",
    mutedTextColor: "#64748B",
    borderColor: "rgba(226, 232, 240, 0.8)",
    borderRadius: "rounded-3xl",
    buttonVariant: "glass",
    fontFamily: "Manrope",
    accentBadge: "Aerial Glass",
    cardStyle: "floating",
    inputStyle: "glass",
  },
  "modern-minimal": {
    id: "canonical-modern-minimal",
    name: "Modern Minimal",
    templateId: "modern-minimal",
    primaryColor: "#18181B",
    secondaryColor: "#F4F4F5",
    accentColor: "#D83A1E",
    backgroundColor: "#FAFAFA",
    surfaceColor: "#FFFFFF",
    textColor: "#18181B",
    mutedTextColor: "#71717A",
    borderColor: "#E4E4E7",
    borderRadius: "rounded-2xl",
    buttonVariant: "solid",
    fontFamily: "Manrope",
    backgroundPattern: "dots",
    accentBadge: "Clean SaaS",
    cardStyle: "bordered",
    inputStyle: "subtle",
  },
  corporate: {
    id: "canonical-corporate",
    name: "Enterprise Corporate",
    templateId: "corporate",
    primaryColor: "#ffffff",
    secondaryColor: "#27272A",
    accentColor: "#F4F4F5",
    backgroundColor: "#FAFAFA",
    surfaceColor: "#FFFFFF",
    textColor: "#18181B",
    mutedTextColor: "#71717A",
    borderColor: "#E4E4E7",
    borderRadius: "rounded-xl",
    buttonVariant: "solid",
    fontFamily: "Inter",
    accentBadge: "Enterprise",
    cardStyle: "bordered",
    inputStyle: "bordered",
  },
  "typeform-modern": {
    id: "canonical-typeform-modern",
    name: "Centered Focus",
    templateId: "typeform-modern",
    primaryColor: "#18181B",
    secondaryColor: "#F4F4F5",
    accentColor: "#D83A1E",
    backgroundColor: "#FAFAFA",
    surfaceColor: "#FFFFFF",
    textColor: "#18181B",
    mutedTextColor: "#71717A",
    borderColor: "#E4E4E7",
    borderRadius: "rounded-2xl",
    buttonVariant: "solid",
    fontFamily: "Manrope",
    backgroundPattern: "dots",
    accentBadge: "Typeform Flow",
    cardStyle: "floating",
    inputStyle: "subtle",
  },
  "classic-japanese": {
    id: "canonical-classic-japanese",
    name: "Classic Japanese",
    templateId: "classic-japanese",
    primaryColor: "#B74C45",
    secondaryColor: "#2C2A29",
    accentColor: "#B74C45",
    backgroundColor: "#EFEBE1",
    surfaceColor: "rgba(253, 251, 247, 0.95)",
    textColor: "#2C2A29",
    mutedTextColor: "#6D6864",
    borderColor: "rgba(44, 42, 41, 0.08)",
    borderRadius: "rounded-2xl",
    buttonVariant: "solid",
    fontFamily: "Cormorant Garamond",
    backgroundPattern: "japanese",
    accentBadge: "和 Premium",
    cardStyle: "elevated",
    inputStyle: "subtle",
  },
};

export function getCanonicalTheme(templateId: TemplateId): FormThemeConfig {
  return CANONICAL_THEMES[templateId] || CANONICAL_THEMES["modern-minimal"];
}

export type TemplateField = {
  label: string;
  type:
    | "SHORT_TEXT"
    | "LONG_TEXT"
    | "EMAIL"
    | "NUMBER"
    | "PHONE"
    | "URL"
    | "SINGLE_SELECT"
    | "MULTI_SELECT"
    | "CHECKBOX"
    | "RATING"
    | "DATE"
    | "TIME"
    | "FILE_UPLOAD"
    | "YES_NO"
    | "PASSWORD"
    | "TEXT";
  description?: string;
  placeholder?: string;
  options?: string[];
  isRequired?: boolean;
};

export type FormTemplate = {
  id: string;
  name: string;
  category: "Business" | "Events" | "HR" | "Education" | "Marketing";
  description: string;
  estimatedTime: string;
  fields: TemplateField[];
  theme: FormThemeConfig;
};

export const STARTER_TEMPLATES: FormTemplate[] = [
  {
    id: "handwritten-sketch-feedback",
    name: "Handwritten Sketchbook Feedback",
    category: "Marketing",
    description: "An authentic hand-drawn sketchbook feedback form with notebook paper, double stroke borders, and handwritten typography.",
    estimatedTime: "~1 min",
    theme: {
      ...CANONICAL_THEMES.sketch,
      accentBadge: "Hand-Drawn",
      headerIcon: "Sparkles",
    },
    fields: [
      {
        label: "Your Name",
        type: "SHORT_TEXT",
        description: "How should we address you in our reply?",
        placeholder: "e.g. Alex Smith",
        isRequired: true,
      },
      {
        label: "Email Address",
        type: "EMAIL",
        description: "We'll send your confirmation copy here.",
        placeholder: "alex@example.com",
        isRequired: true,
      },
      {
        label: "Overall Experience",
        type: "RATING",
        description: "Rate your overall experience with our service.",
        isRequired: true,
      },
      {
        label: "Would you recommend us?",
        type: "YES_NO",
        description: "Let us know if you'd recommend us to your friends or colleagues.",
        isRequired: true,
      },
      {
        label: "Detailed Notes & Feedback",
        type: "LONG_TEXT",
        description: "Write your thoughts, suggestions, or ideas down on paper.",
        placeholder: "Tell us what went great or what we can improve...",
        isRequired: false,
      },
    ],
  },
  {
    id: "contact-form",
    name: "Modern SaaS Contact Form",
    category: "Business",
    description: "Crisp, disciplined whitespace with linear borders. Perfect for client inquiries, project requests, and business collaborations.",
    estimatedTime: "~45 sec",
    theme: {
      ...CANONICAL_THEMES["modern-minimal"],
      accentBadge: "Clean SaaS",
      headerIcon: "MessageCircle",
    },
    fields: [
      {
        label: "Full Name",
        type: "SHORT_TEXT",
        placeholder: "Aarav Sharma",
        isRequired: true,
      },
      {
        label: "Business Email",
        type: "EMAIL",
        placeholder: "aarav@company.in",
        isRequired: true,
      },
      {
        label: "Phone Number",
        type: "PHONE",
        placeholder: "+91 98765 43210",
        isRequired: false,
      },
      {
        label: "Tell us about your project",
        type: "LONG_TEXT",
        placeholder: "Tell us about your project scope, timeline, or requirements...",
        isRequired: true,
      },
    ],
  },
  {
    id: "event-registration",
    name: "Conference & Hackathon Registration",
    category: "Events",
    description: "Punchy, tactile registration form with bold black borders and neo-yellow accents. Designed for high conversion.",
    estimatedTime: "~1 min",
    theme: {
      ...CANONICAL_THEMES["neo-brutalist"],
      accentBadge: "Neo-Brutalist",
      headerIcon: "Ticket",
    },
    fields: [
      {
        label: "Full Name",
        type: "SHORT_TEXT",
        placeholder: "Rohan Sharma",
        isRequired: true,
      },
      {
        label: "Email Address",
        type: "EMAIL",
        placeholder: "rohan@company.in",
        isRequired: true,
      },
      {
        label: "Phone Number",
        type: "PHONE",
        placeholder: "+91 98765 43210",
        isRequired: true,
      },
      {
        label: "Pass Type",
        type: "SINGLE_SELECT",
        options: ["General Attendee", "VIP Pass", "Speaker / Mentor", "Student Pass"],
        isRequired: true,
      },
      {
        label: "Number of Guests",
        type: "NUMBER",
        placeholder: "1",
        isRequired: true,
      },
    ],
  },
  {
    id: "customer-feedback",
    name: "Conversational Customer Feedback",
    category: "Marketing",
    description: "High-focus single question flow. Eliminates cognitive fatigue with step-by-step navigation and smooth keyboard interactions.",
    estimatedTime: "~1 min",
    theme: {
      ...CANONICAL_THEMES["typeform-modern"],
      accentBadge: "Step-by-Step",
      headerIcon: "Smile",
    },
    fields: [
      {
        label: "What is your name?",
        type: "SHORT_TEXT",
        placeholder: "Priya Sharma",
        isRequired: true,
      },
      {
        label: "What is your email address?",
        type: "EMAIL",
        placeholder: "priya@email.com",
        isRequired: false,
      },
      {
        label: "How would you rate your overall experience?",
        type: "RATING",
        isRequired: true,
      },
      {
        label: "What's the one thing we could do better?",
        type: "LONG_TEXT",
        placeholder: "Tell us what you enjoyed or what we can improve...",
        isRequired: true,
      },
    ],
  },
  {
    id: "customer-survey",
    name: "Tactile Product Survey",
    category: "Education",
    description: "Hard offset shadows, punchy tactile options, and high contrast formatting for maximum survey response clarity.",
    estimatedTime: "~2 mins",
    theme: {
      ...CANONICAL_THEMES["neo-brutalist"],
      accentBadge: "Tactile Flow",
      headerIcon: "BarChart3",
    },
    fields: [
      {
        label: "Participant Name",
        type: "SHORT_TEXT",
        placeholder: "Ananya Singh",
        isRequired: true,
      },
      {
        label: "Primary Role",
        type: "SINGLE_SELECT",
        options: ["Product Designer", "Software Engineer", "Founder / CEO", "Product Manager"],
        isRequired: true,
      },
      {
        label: "Product Satisfaction",
        type: "RATING",
        isRequired: true,
      },
      {
        label: "Key Suggestions",
        type: "LONG_TEXT",
        placeholder: "Share your experience or suggestions to help us improve...",
        isRequired: false,
      },
    ],
  },
  {
    id: "job-application",
    name: "Enterprise Job Application",
    category: "HR",
    description: "Structured corporate boxed containers, clean section dividers, and resume upload built for professional recruitment.",
    estimatedTime: "~3 mins",
    theme: {
      ...CANONICAL_THEMES.corporate,
      accentBadge: "Enterprise Boxed",
      headerIcon: "Briefcase",
    },
    fields: [
      {
        label: "Full Name",
        type: "SHORT_TEXT",
        placeholder: "Arjun Mehta",
        isRequired: true,
      },
      {
        label: "Email Address",
        type: "EMAIL",
        placeholder: "arjun@email.com",
        isRequired: true,
      },
      {
        label: "Phone Number",
        type: "PHONE",
        placeholder: "+91 98765 43210",
        isRequired: true,
      },
      {
        label: "Portfolio / LinkedIn",
        type: "URL",
        placeholder: "https://linkedin.com/in/arjunmehta",
        isRequired: false,
      },
      {
        label: "Resume",
        type: "FILE_UPLOAD",
        description: "Upload your resume (PDF or DOCX, max 10 MB)",
        isRequired: true,
      },
      {
        label: "Cover Letter",
        type: "LONG_TEXT",
        placeholder: "Briefly tell us about your experience, skills, and why you're interested in this role.",
        isRequired: true,
      },
    ],
  },
  {
    id: "newsletter-signup",
    name: "Minimalist Weekly Digest",
    category: "Marketing",
    description: "Ultra-clean single page newsletter signup with email validation and privacy-first design.",
    estimatedTime: "~30 sec",
    theme: {
      ...CANONICAL_THEMES["modern-minimal"],
      accentBadge: "Minimalist",
      headerIcon: "Mail",
    },
    fields: [
      {
        label: "First Name",
        type: "SHORT_TEXT",
        placeholder: "Kavya",
        isRequired: true,
      },
      {
        label: "Email Address",
        type: "EMAIL",
        placeholder: "kavya@email.com",
        isRequired: true,
      },
    ],
  },
  {
    id: "student-admission",
    name: "Academic Admission Application",
    category: "Education",
    description: "Clean institutional boxed application form for university programs, fellowships, and scholarship applications.",
    estimatedTime: "~2 mins",
    theme: {
      ...CANONICAL_THEMES.corporate,
      accentBadge: "Institutional",
      headerIcon: "GraduationCap",
    },
    fields: [
      {
        label: "Student Name",
        type: "SHORT_TEXT",
        placeholder: "Rahul Kumar",
        isRequired: true,
      },
      {
        label: "Email Address",
        type: "EMAIL",
        placeholder: "rahul@email.com",
        isRequired: true,
      },
      {
        label: "Degree Program",
        type: "SINGLE_SELECT",
        options: ["Computer Science", "Business Administration", "Design & Media", "Mechanical Engineering"],
        placeholder: "Select your preferred program",
        isRequired: true,
      },
      {
        label: "Academic Transcripts",
        type: "FILE_UPLOAD",
        description: "Attach your previous marksheet or diploma certificate",
        isRequired: false,
      },
    ],
  },
  {
    id: "order-request",
    name: "Tactile Order & Service Request",
    category: "Business",
    description: "High-contrast commercial order form with clear specification fields and crisp status tags.",
    estimatedTime: "~2 mins",
    theme: {
      ...CANONICAL_THEMES["neo-brutalist"],
      accentBadge: "High Contrast",
      headerIcon: "ShoppingBag",
    },
    fields: [
      {
        label: "Full Name",
        type: "SHORT_TEXT",
        placeholder: "Neha Verma",
        isRequired: true,
      },
      {
        label: "Contact Email",
        type: "EMAIL",
        placeholder: "neha@email.com",
        isRequired: true,
      },
      {
        label: "Order Details",
        type: "LONG_TEXT",
        placeholder: "Specify items, quantities, custom specifications, or deadlines...",
        isRequired: true,
      },
    ],
  },
  {
    id: "booking-form",
    name: "Aerial VIP Consultation Booking",
    category: "Events",
    description: "Suspended translucent glass card with frosted pearl accents and smooth backdrop blur. Designed for premium services.",
    estimatedTime: "~2 mins",
    theme: {
      ...CANONICAL_THEMES["minimal-float"],
      accentBadge: "Aerial Glass",
      headerIcon: "CalendarDays",
    },
    fields: [
      {
        label: "Client Name",
        type: "SHORT_TEXT",
        placeholder: "Aditi Sharma",
        isRequired: true,
      },
      {
        label: "Preferred Date",
        type: "DATE",
        isRequired: true,
      },
      {
        label: "Session Goals & Requests",
        type: "LONG_TEXT",
        placeholder: "Describe the primary outcomes you want to achieve from this consultation...",
        isRequired: false,
      },
    ],
  },
  {
    id: "appointment-form",
    name: "Calm Healthcare & Wellness",
    category: "Business",
    description: "Serene, accessible appointment scheduling with time selection and patient confidentiality indicators.",
    estimatedTime: "~2 mins",
    theme: {
      ...CANONICAL_THEMES["minimal-float"],
      accentBadge: "Atmospheric",
      headerIcon: "Stethoscope",
    },
    fields: [
      {
        label: "Patient Name",
        type: "SHORT_TEXT",
        placeholder: "Priyanshu Kumar",
        isRequired: true,
      },
      {
        label: "Contact Number",
        type: "PHONE",
        placeholder: "+91 98765 43210",
        isRequired: true,
      },
      {
        label: "Preferred Appointment Time",
        type: "TIME",
        isRequired: true,
      },
    ],
  },
  {
    id: "support-request",
    name: "Developer Terminal Bug Report",
    category: "Business",
    description: "Monospace CLI aesthetic with terminal command line prompts and developer diagnostic inputs.",
    estimatedTime: "~2 mins",
    theme: {
      ...CANONICAL_THEMES["dark-command"],
      accentBadge: "CLI Terminal",
      headerIcon: "LifeBuoy",
    },
    fields: [
      {
        label: "Reporter Handle / Name",
        type: "SHORT_TEXT",
        placeholder: "dev@user",
        isRequired: true,
      },
      {
        label: "Email for Log Reply",
        type: "EMAIL",
        placeholder: "dev@company.com",
        isRequired: true,
      },
      {
        label: "Issue Severity",
        type: "SINGLE_SELECT",
        options: ["P0 - Critical Outage", "P1 - High Latency / Bug", "P2 - Feature Request", "P3 - Minor UI"],
        isRequired: true,
      },
      {
        label: "Stack Trace / Repro Steps",
        type: "LONG_TEXT",
        placeholder: "Paste console error output, curl reproduction, or terminal logs...",
        isRequired: true,
      },
    ],
  },
  {
    id: "lead-generation",
    name: "Terminal Waitlist & Beta Access",
    category: "Marketing",
    description: "Interactive command-line waitlist intake. Highly appealing to engineers, hackers, and modern tech audiences.",
    estimatedTime: "~1 min",
    theme: {
      ...CANONICAL_THEMES["dark-command"],
      accentBadge: "Git Bash Shell",
      headerIcon: "Rocket",
    },
    fields: [
      {
        label: "Company / GitHub Org",
        type: "SHORT_TEXT",
        placeholder: "acme-corp",
        isRequired: true,
      },
      {
        label: "Developer Email",
        type: "EMAIL",
        placeholder: "founder@acme.dev",
        isRequired: true,
      },
    ],
  },
];

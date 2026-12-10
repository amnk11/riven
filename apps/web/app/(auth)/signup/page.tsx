import type { Metadata } from "next";
import { SignupForm } from "~/components/signup-form";
import AmbientBackground from "~/components/AmbientBackground";

export const metadata: Metadata = {
  title: "Create an Account",
  description: "Sign up for Riven to build custom forms, configure visual logic, and collect responses.",
  alternates: {
    canonical: "/signup",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function SignupPage() {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-black p-6 text-white md:p-10">
      <AmbientBackground />
      <div className="relative z-10 w-full max-w-sm md:max-w-4xl">
        <SignupForm />
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { LoginForm } from "~/components/login-form";
import AmbientBackground from "~/components/AmbientBackground";

export const metadata: Metadata = {
  title: "Log In",
  description: "Sign in to your Riven account to build forms, analyze submissions, and customize logic.",
  alternates: {
    canonical: "/login",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function LoginPage() {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-black p-6 text-white md:p-10">
      <AmbientBackground />
      <div className="relative z-10 w-full max-w-sm md:max-w-4xl">
        <LoginForm />
      </div>
    </div>
  );
}

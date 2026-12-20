import { inquiryId } from "~/components/landing/inquiry-handoff";
import type { Metadata } from "next";
import { SignupForm } from "~/components/signup-form";

export const metadata: Metadata = {
  title: "Create an Account",
  description: "Sign up for Riven to build custom forms, configure visual logic, and collect responses.",
  alternates: {
    canonical: "/signup",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ inquiry?: string }> }) {
  const inquiry = inquiryId((await searchParams).inquiry);
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-background p-6 text-foreground md:p-10">
      <div className="relative z-10 w-full max-w-sm md:max-w-4xl">
        <SignupForm inquiry={inquiry} />
      </div>
    </div>
  );
}

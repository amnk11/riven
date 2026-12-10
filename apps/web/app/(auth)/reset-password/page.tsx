import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "~/components/reset-password-form";
import AmbientBackground from "~/components/AmbientBackground";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ResetPasswordPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black p-4 text-white">
      <AmbientBackground />
      <div className="relative z-10 w-full max-w-md">
        <Suspense fallback={<div className="text-sm text-neutral-500">Loading reset form...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}

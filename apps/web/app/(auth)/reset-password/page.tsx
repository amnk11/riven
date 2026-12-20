import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "~/components/reset-password-form";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ResetPasswordPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-4 text-foreground">
      <div className="relative z-10 w-full max-w-md">
        <Suspense fallback={<div className="text-sm text-muted-foreground">Loading reset form...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}

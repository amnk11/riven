import type { Metadata } from "next";
import { ForgotPasswordForm } from "../../../components/forgot-password-form";
import AmbientBackground from "~/components/AmbientBackground";

export const metadata: Metadata = {
  title: "Forgot Password",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ForgotPasswordPage() {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-black p-6 text-white md:p-10">
      <AmbientBackground />
      <div className="relative z-10 w-full max-w-md">
        <ForgotPasswordForm />
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft } from "lucide-react";
import { authClient } from "@repo/auth/client";
import posthog from "posthog-js";

import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Field, FieldDescription, FieldLabel } from "~/components/ui/field";
import { Input } from "~/components/ui/input";

type ForgotPasswordFormValues = {
  email: string;
};

export function ForgotPasswordForm({ className, ...props }: React.ComponentProps<"div">) {
  const [loading, setLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    mode: "onBlur",
  });

  const onSubmit = async (data: ForgotPasswordFormValues) => {
    await authClient.requestPasswordReset(
      {
        email: data.email,
        redirectTo: "/reset-password",
      },
      {
        onRequest: () => setLoading(true),
        onSuccess: () => {
          posthog.capture("password_reset_requested");
          setLoading(false);
          setIsSubmitted(true);
        },
        onError: (ctx: { error: { message?: string } }) => {
          setLoading(false);
          alert(ctx.error.message || "Failed to send password reset link.");
        },
      },
    );
  };

  return (
    <div className={cn("flex flex-col gap-5", className)} {...props}>
      <Card className="w-full max-w-md rounded-[28px] border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-[#131618] p-2 text-[#F1EFEA] shadow-2xl backdrop-blur-xl">
        <CardContent className="p-6 md:p-8">
          <div>
            {/* Header / Brand Logo */}
            <div className="mb-5 flex items-center gap-2">
              <Image src="/riven-logo.webp" alt="Riven" width={28} height={28} />
              <span className="text-xl font-semibold tracking-[-0.035em] text-[#F1EFEA]">Riven</span>
            </div>

            {/* Title & Description */}
            <div className="flex flex-col gap-1.5 text-left">
              <h1 className="text-2xl font-bold tracking-[-0.035em] text-[#F1EFEA]">Reset your password</h1>
              <p className="text-sm leading-relaxed text-[#9A9D96]">
                Enter your email address and we will send you a link to reset your password.
              </p>
            </div>

            {isSubmitted ? (
              <div className="my-5 rounded-lg border border-[rgba(241,239,234,0.1)] bg-[#1A1E21] p-4 text-sm text-[#F1EFEA]">
                If an account exists for that email, we have sent a password reset link!
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="mt-5 flex flex-col gap-4">
                {/* Email Field */}
                <Field>
                  <FieldLabel htmlFor="email" className="font-medium text-[#F1EFEA]">
                    Email address<span className="text-[#D83A1E] ml-1">*</span>
                  </FieldLabel>

                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email address"
                    disabled={loading}
                    className="h-11 border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#F1EFEA] placeholder:text-[#626660] transition-colors focus-visible:border-[rgba(241,239,234,0.3)] focus-visible:bg-[#1A1E21] focus-visible:ring-0"
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: "Invalid email address",
                      },
                    })}
                  />

                  {errors.email && (
                    <FieldDescription className="text-rose-400">
                      {errors.email.message}
                    </FieldDescription>
                  )}
                </Field>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={loading}
                  className="mt-2 h-11 w-full rounded-xl bg-[#F1EFEA] text-base font-bold text-[#0D0F10] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#FFFFFF] hover:shadow-[0_8px_24px_-6px_rgba(241,239,234,0.25)] cursor-pointer"
                >
                  {loading ? "Sending link..." : "Send Reset Link"}
                </Button>
              </form>
            )}

            {/* Back to Login Link */}
            <div className="flex justify-center pt-5">
              <Link
                href="/login"
                className="flex items-center gap-1.5 text-sm font-medium text-[#9A9D96] transition-colors hover:text-[#F1EFEA]"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Back to login</span>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


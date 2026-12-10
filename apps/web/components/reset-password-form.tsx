"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { authClient } from "@repo/auth/client";
import posthog from "posthog-js";

import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Field, FieldDescription, FieldLabel } from "~/components/ui/field";
import { Input } from "~/components/ui/input";

type ResetPasswordFormValues = {
  password: string;
  confirmPassword: string;
};

export function ResetPasswordForm({ className, ...props }: React.ComponentProps<"div">) {
  const [loading, setLoading] = useState(false);
  const [isResetSuccess, setIsResetSuccess] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  // URL se reset token read karna (?token=xyz)
  const token = searchParams.get("token");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    mode: "onBlur",
  });

  const onSubmit = async (data: ResetPasswordFormValues) => {
    if (!token) {
      alert("Invalid or missing reset token.");
      return;
    }

    await authClient.resetPassword(
      {
        newPassword: data.password,
        token: token,
      },
      {
        onRequest: () => setLoading(true),
        onSuccess: () => {
          posthog.capture("password_reset_completed");
          setLoading(false);
          setIsResetSuccess(true);
          setTimeout(() => {
            router.push("/login");
          }, 2500);
        },
        onError: (ctx: { error: { message?: string } }) => {
          setLoading(false);
          alert(ctx.error.message || "Failed to reset password.");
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
            <div className="mb-5 flex flex-col gap-1.5 text-left">
              <h1 className="text-2xl font-bold tracking-[-0.035em] text-[#F1EFEA]">Set new password</h1>
              <p className="text-sm leading-relaxed text-[#9A9D96]">
                Enter and confirm your new password below.
              </p>
            </div>

            {!token ? (
              <div className="my-5 rounded-lg border border-[rgba(241,239,234,0.1)] bg-[#1A1E21] p-4 text-sm font-medium text-[#F1EFEA]">
                Invalid or missing password reset token. Please request a new link.
              </div>
            ) : isResetSuccess ? (
              <div className="my-5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm font-medium text-emerald-400">
                Password updated successfully! Redirecting to login...
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="mt-5 flex flex-col gap-4">
                {/* Password Field */}
                <Field>
                  <FieldLabel htmlFor="password" className="font-medium text-[#F1EFEA]">
                    New Password<span className="text-[#D83A1E] ml-1">*</span>
                  </FieldLabel>

                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter new password"
                    disabled={loading}
                    className="h-11 border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#F1EFEA] placeholder:text-[#626660] transition-colors focus-visible:border-[rgba(241,239,234,0.3)] focus-visible:bg-[#1A1E21] focus-visible:ring-0"
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 8,
                        message: "Password must be at least 8 characters",
                      },
                    })}
                  />

                  {errors.password && (
                    <FieldDescription className="text-rose-400">
                      {errors.password.message}
                    </FieldDescription>
                  )}
                </Field>

                {/* Confirm Password Field */}
                <Field>
                  <FieldLabel htmlFor="confirmPassword" className="font-medium text-[#F1EFEA]">
                    Confirm Password<span className="text-[#D83A1E] ml-1">*</span>
                  </FieldLabel>

                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm new password"
                    disabled={loading}
                    className="h-11 border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#F1EFEA] placeholder:text-[#626660] transition-colors focus-visible:border-[rgba(241,239,234,0.3)] focus-visible:bg-[#1A1E21] focus-visible:ring-0"
                    {...register("confirmPassword", {
                      required: "Please confirm your password",
                      validate: (val: string) => {
                        if (watch("password") !== val) {
                          return "Passwords do not match";
                        }
                      },
                    })}
                  />

                  {errors.confirmPassword && (
                    <FieldDescription className="text-rose-400">
                      {errors.confirmPassword.message}
                    </FieldDescription>
                  )}
                </Field>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={loading}
                  className="mt-2 h-11 w-full rounded-xl bg-[#F1EFEA] text-base font-bold text-[#0D0F10] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#FFFFFF] hover:shadow-[0_8px_24px_-6px_rgba(241,239,234,0.25)] cursor-pointer"
                >
                  {loading ? "Resetting..." : "Reset Password"}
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


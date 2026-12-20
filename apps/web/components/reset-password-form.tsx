"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";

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
  const [requestError, setRequestError] = useState("");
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
      setRequestError("Invalid or missing reset token.");
      return;
    }

    setRequestError("");
    try {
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
          setRequestError(ctx.error.message || "Failed to reset password.");
        },
      },
    );
    } catch {
      setLoading(false);
      setRequestError("Couldn’t reach Riven. Check your connection and try again.");
    }
  };

  return (
    <div className={cn("flex flex-col gap-5", className)} {...props}>
      <Card className="w-full max-w-md rounded-xl border border-border bg-card p-2 text-foreground shadow-md backdrop-blur-xl">
        <CardContent className="p-6 md:p-8">
          <div>

            <div className="mb-5 flex flex-col gap-1.5 text-left">
              <h1 className="text-2xl font-bold tracking-[-0.035em] text-foreground">Set new password</h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Enter and confirm your new password below.
              </p>
            </div>

            {!token ? (
              <div className="my-5 rounded-lg border border-border bg-secondary p-4 text-sm font-medium text-foreground">
                This reset link is missing or expired. <Link className="underline" href="/forgot-password">Request another link</Link>.
              </div>
            ) : isResetSuccess ? (
              <div className="my-5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                Password updated successfully! Redirecting to login...
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="mt-5 flex flex-col gap-4">
                {requestError && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{requestError}</p>}
                {/* Password Field */}
                <Field>
                  <FieldLabel htmlFor="password" className="font-medium text-foreground">
                    New Password<span className="text-studio-brand ml-1">*</span>
                  </FieldLabel>

                  <Input
                    id="password"
                    type="password" autoComplete="new-password"
                    placeholder="Enter new password"
                    disabled={loading}
                    className="h-11 border-border bg-secondary text-foreground placeholder:text-muted-foreground transition-colors focus-visible:border-input focus-visible:bg-secondary focus-visible:ring-0"
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 8,
                        message: "Password must be at least 8 characters",
                      },
                    })}
                  />

                  {errors.password && (
                    <FieldDescription className="text-rose-700 dark:text-rose-400">
                      {errors.password.message}
                    </FieldDescription>
                  )}
                </Field>

                {/* Confirm Password Field */}
                <Field>
                  <FieldLabel htmlFor="confirmPassword" className="font-medium text-foreground">
                    Confirm Password<span className="text-studio-brand ml-1">*</span>
                  </FieldLabel>

                  <Input
                    id="confirmPassword"
                    type="password" autoComplete="new-password"
                    placeholder="Confirm new password"
                    disabled={loading}
                    className="h-11 border-border bg-secondary text-foreground placeholder:text-muted-foreground transition-colors focus-visible:border-input focus-visible:bg-secondary focus-visible:ring-0"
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
                    <FieldDescription className="text-rose-700 dark:text-rose-400">
                      {errors.confirmPassword.message}
                    </FieldDescription>
                  )}
                </Field>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={loading}
                  className="mt-2 h-11 w-full rounded-xl bg-primary text-base font-bold text-primary-foreground transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/90 shadow-sm cursor-pointer"
                >
                  {loading ? "Resetting..." : "Reset Password"}
                </Button>
              </form>
            )}

            {/* Back to Login Link */}
            <div className="flex justify-center pt-5">
              <Link
                href="/login"
                className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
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


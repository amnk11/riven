"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";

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
  const [requestError, setRequestError] = useState("");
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
    setRequestError("");
    try {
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
          setRequestError(ctx.error.message || "Failed to send password reset link.");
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

            <div className="flex flex-col gap-1.5 text-left">
              <h1 className="text-2xl font-bold tracking-[-0.035em] text-foreground">Reset your password</h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Enter your email address and we will send you a link to reset your password.
              </p>
            </div>

            {isSubmitted ? (
              <div className="my-5 rounded-lg border border-border bg-secondary p-4 text-sm text-foreground">
                If an account exists for that email, we have sent a password reset link!
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="mt-5 flex flex-col gap-4">
                {requestError && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{requestError}</p>}
                {/* Email Field */}
                <Field>
                  <FieldLabel htmlFor="email" className="font-medium text-foreground">
                    Email address<span className="text-studio-brand ml-1">*</span>
                  </FieldLabel>

                  <Input
                    id="email"
                    type="email" autoComplete="email" spellCheck={false}
                    placeholder="Enter your email address"
                    disabled={loading}
                    className="h-11 border-border bg-secondary text-foreground placeholder:text-muted-foreground transition-colors focus-visible:border-input focus-visible:bg-secondary focus-visible:ring-0"
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: "Invalid email address",
                      },
                    })}
                  />

                  {errors.email && (
                    <FieldDescription className="text-rose-700 dark:text-rose-400">
                      {errors.email.message}
                    </FieldDescription>
                  )}
                </Field>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={loading}
                  className="mt-2 h-11 w-full rounded-xl bg-primary text-base font-bold text-primary-foreground transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/90 shadow-sm cursor-pointer"
                >
                  {loading ? "Sending link..." : "Send Reset Link"}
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


"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { authClient } from "@repo/auth/client";
import posthog from "posthog-js";

import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";

type SignupFormValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export function SignupForm({ inquiry, className, ...props }: React.ComponentProps<"div"> & { inquiry?: string }) {
  const [loading, setLoading] = useState(false);
  const destination = inquiry ? "/dashboard/inquiry/" + inquiry : "/dashboard";
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignupFormValues>({
    mode: "onBlur",
  });

  const password = watch("password");

  const onSubmit = async (data: SignupFormValues) => {
    await authClient.signUp.email(
      {
        email: data.email,
        password: data.password,
        name: data.name,
        callbackURL: destination,
      },
      {
        onRequest: () => setLoading(true),
        onSuccess: () => {
          posthog.capture("account_created", { signup_method: "email" });
          setLoading(false);
          router.push(destination);
        },
        onError: (ctx) => {
          setLoading(false);
          toast.error(ctx.error.message || "Something went wrong during sign up.");
        },
      },
    );
  };

  // Google Social Login Handler
  const handleGoogleSignUp = async () => {
    posthog.capture("social_signup_started", { provider: "google" });
    await authClient.signIn.social({
      provider: "google",
      callbackURL: destination,
    });
  };

  const handleGithubSignUp = async () => {
    posthog.capture("social_signup_started", { provider: "github" });
    await authClient.signIn.social({
      provider: "github",
      callbackURL: destination,
    });
  };

  const handleDiscordSignUp = async () => {
    posthog.capture("social_signup_started", { provider: "discord" });
    await authClient.signIn.social({
      provider: "discord",
      callbackURL: destination,
    });
  };

  return (
    <div className={cn("flex flex-col gap-5", className)} {...props}>
      <Card className="overflow-hidden rounded-[28px] border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-[#131618] p-0 text-[#F1EFEA] shadow-2xl backdrop-blur-xl">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form onSubmit={handleSubmit(onSubmit)} className="p-5 sm:p-7 md:p-10">
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold tracking-[-0.035em] text-[#F1EFEA]">
                  Create your account
                </h1>

                <p className="text-sm text-balance text-[#9A9D96]">
                  Start building forms in minutes
                </p>
              </div>

              {/* Name */}
              <Field>
                <FieldLabel htmlFor="name" className="text-[#F1EFEA]">Full Name</FieldLabel>

                <Input
                  id="name"
                  type="text"
                  placeholder="Jane Doe"
                  disabled={loading}
                  className="h-11 border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#F1EFEA] text-base md:text-sm placeholder:text-[#626660] transition-colors focus-visible:border-[rgba(241,239,234,0.3)] focus-visible:bg-[#1A1E21] focus-visible:ring-0"
                  {...register("name", {
                    required: "Name is required",
                  })}
                />

                {errors.name && (
                  <FieldDescription className="text-rose-400">
                    {errors.name.message}
                  </FieldDescription>
                )}
              </Field>

              {/* Email */}
              <Field>
                <FieldLabel htmlFor="email" className="text-[#F1EFEA]">Email</FieldLabel>

                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  disabled={loading}
                  className="h-11 border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#F1EFEA] text-base md:text-sm placeholder:text-[#626660] transition-colors focus-visible:border-[rgba(241,239,234,0.3)] focus-visible:bg-[#1A1E21] focus-visible:ring-0"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                />

                {errors.email ? (
                  <FieldDescription className="text-rose-400">
                    {errors.email.message}
                  </FieldDescription>
                ) : (
                  <FieldDescription className="text-[#626660]">
                    We&apos;ll use this to contact you. We will not share your email with anyone
                    else.
                  </FieldDescription>
                )}
              </Field>

              {/* Passwords */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field>
                  <FieldLabel htmlFor="password" className="text-[#F1EFEA]">Password</FieldLabel>

                  <Input
                    id="password"
                    type="password"
                    disabled={loading}
                    className="h-11 border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#F1EFEA] transition-colors focus-visible:border-[rgba(241,239,234,0.3)] focus-visible:bg-[#1A1E21] focus-visible:ring-0"
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 8,
                        message: "Password must be at least 8 characters",
                      },
                    })}
                  />

                  {errors.password ? (
                    <FieldDescription className="text-rose-400">
                      {errors.password.message}
                    </FieldDescription>
                  ) : (
                    <FieldDescription className="text-[#626660]">Must be at least 8 characters long.</FieldDescription>
                  )}
                </Field>

                <Field>
                  <FieldLabel htmlFor="confirm-password" className="text-[#F1EFEA]">Confirm Password</FieldLabel>

                  <Input
                    id="confirm-password"
                    type="password"
                    disabled={loading}
                    className="h-11 border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#F1EFEA] transition-colors focus-visible:border-[rgba(241,239,234,0.3)] focus-visible:bg-[#1A1E21] focus-visible:ring-0"
                    {...register("confirmPassword", {
                      required: "Confirm password is required",
                      validate: (value) => value === password || "Passwords do not match",
                    })}
                  />

                  {errors.confirmPassword ? (
                    <FieldDescription className="text-rose-400">
                      {errors.confirmPassword.message}
                    </FieldDescription>
                  ) : (
                    <FieldDescription className="text-[#626660]">Re-enter your password.</FieldDescription>
                  )}
                </Field>
              </div>

              {/* Submit Button */}
              <Field>
                <Button
                  type="submit"
                  className="h-11 w-full rounded-xl bg-[#F1EFEA] text-sm font-bold text-[#0D0F10] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#FFFFFF] hover:shadow-[0_8px_24px_-6px_rgba(241,239,234,0.25)] cursor-pointer"
                  disabled={loading}
                >
                  {loading ? "Creating Account..." : "Create Account"}
                </Button>
              </Field>

              <FieldSeparator className="text-[#626660] *:data-[slot=field-separator-content]:bg-[#131618] *:data-[slot=field-separator-content]:text-[#9A9D96]">
                Or continue with
              </FieldSeparator>

              {/* OAuth Buttons */}
              <Field className="grid grid-cols-3 gap-4">
                <Button
                  variant="outline"
                  className="border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#9A9D96] transition-all hover:-translate-y-0.5 hover:border-[rgba(241,239,234,0.18)] hover:bg-[#22272B] hover:text-[#F1EFEA] cursor-pointer"
                  type="button"
                  disabled={loading}
                  onClick={handleGithubSignUp}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M12 .297C5.373.297 0 5.67 0 12.297c0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.757-1.333-1.757-1.089-.744.083-.729.083-.729 1.205.084 1.84 1.236 1.84 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.775.418-1.305.762-1.605-2.665-.304-5.467-1.334-5.467-5.931 0-1.31.469-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.49 11.49 0 0 1 12 6.844c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.655 1.652.243 2.873.119 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.814 1.102.814 2.222 0 1.606-.015 2.898-.015 3.293 0 .319.216.694.825.576C20.565 22.092 24 17.6 24 12.297 24 5.67 18.627.297 12 .297z"
                    />
                  </svg>
                  <span className="sr-only">Sign up with github</span>
                </Button>

                <Button
                  variant="outline"
                  className="border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#9A9D96] transition-all hover:-translate-y-0.5 hover:border-[rgba(241,239,234,0.18)] hover:bg-[#22272B] hover:text-[#F1EFEA] cursor-pointer"
                  type="button"
                  onClick={handleGoogleSignUp}
                  disabled={loading}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                    <path
                      d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                      fill="currentColor"
                    />
                  </svg>
                  <span className="sr-only">Sign up with Google</span>
                </Button>

                <Button
                  variant="outline"
                  className="border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#9A9D96] transition-all hover:-translate-y-0.5 hover:border-[rgba(241,239,234,0.18)] hover:bg-[#22272B] hover:text-[#F1EFEA] cursor-pointer"
                  type="button"
                  disabled={loading}
                  onClick={handleDiscordSignUp}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                    <path
                      d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"
                      fill="currentColor"
                    />
                  </svg>
                  <span className="sr-only">Sign up with Discord</span>
                </Button>
              </Field>

              <FieldDescription className="text-center text-[#9A9D96]">
                Already have an account?{" "}
                <Link
                  href={inquiry ? "/login?inquiry=" + inquiry : "/login"}
                  className="text-[#F1EFEA] underline underline-offset-4 transition-colors hover:text-white"
                >
                  Sign in
                </Link>
              </FieldDescription>
            </FieldGroup>
          </form>

          <div className="relative hidden border-l border-[rgba(241,239,234,0.08)] bg-[#0D0F10] md:block">
            <Image
              src="/banner.webp"
              fill
              sizes="(min-width: 768px) 50vw, 0vw"
              alt="Riven Form Builder"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </CardContent>
      </Card>

      <FieldDescription className="px-6 text-center text-xs text-[#626660]">
        By clicking continue, you agree to our <Link href="/terms" className="text-[#9A9D96] hover:text-[#F1EFEA]">Terms of Service</Link> and{" "}
        <Link href="/privacy" className="text-[#9A9D96] hover:text-[#F1EFEA]">Privacy Policy</Link>.
      </FieldDescription>
    </div>
  );
}


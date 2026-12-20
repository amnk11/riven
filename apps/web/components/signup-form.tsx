"use client";

import { GoogleAccessButton } from "./google-access-button";
import { useAccountAccess } from "./use-account-access";

import { useForm } from "react-hook-form";

import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import Image from "next/image";
import Link from "next/link";

type SignupFormValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export function SignupForm({ inquiry, className, ...props }: React.ComponentProps<"div"> & { inquiry?: string }) {
  const { loading, error, emailAccess, googleAccess } = useAccountAccess(inquiry);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignupFormValues>({
    mode: "onBlur",
  });

  const password = watch("password");

  return (
    <div className={cn("flex flex-col gap-5", className)} {...props}>
      <Card className="overflow-hidden rounded-xl border border-border bg-card p-0 text-foreground shadow-md backdrop-blur-xl">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form onSubmit={handleSubmit(emailAccess)} className="p-5 sm:p-7 lg:p-9">
            <FieldGroup className="gap-5">
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold tracking-[-0.035em] text-foreground">
                  Create your account
                </h1>

                <p className="text-sm text-balance text-muted-foreground">
                  {inquiry ? "Your project inquiry will open as a draft." : "Create a workspace for your forms."}
                </p>
              </div>

              {/* Name */}
              <Field>
                <FieldLabel htmlFor="name" className="text-foreground">Full Name</FieldLabel>

                <Input
                  id="name" autoComplete="name"
                  type="text"
                  placeholder="Jane Doe"
                  disabled={loading}
                  className="h-11 border-border bg-secondary text-foreground text-base md:text-sm placeholder:text-muted-foreground transition-colors focus-visible:border-input focus-visible:bg-secondary focus-visible:ring-0"
                  {...register("name", {
                    required: "Name is required",
                    validate: value => !!value.trim() || "Enter your name",
                  })}
                />

                {errors.name && (
                  <FieldDescription className="text-rose-700 dark:text-rose-400">
                    {errors.name.message}
                  </FieldDescription>
                )}
              </Field>

              {/* Email */}
              <Field>
                <FieldLabel htmlFor="email" className="text-foreground">Email</FieldLabel>

                <Input
                  id="email"
                  type="email" autoComplete="email" spellCheck={false}
                  placeholder="m@example.com"
                  disabled={loading}
                  className="h-11 border-border bg-secondary text-foreground text-base md:text-sm placeholder:text-muted-foreground transition-colors focus-visible:border-input focus-visible:bg-secondary focus-visible:ring-0"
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

              {/* Passwords */}
              <div className="grid grid-cols-1 min-[480px]:grid-cols-2 gap-4">
                <Field>
                  <FieldLabel htmlFor="password" className="text-foreground">Password</FieldLabel>

                  <Input
                    id="password"
                    type="password" autoComplete="new-password"
                    disabled={loading}
                    className="h-11 border-border bg-secondary text-foreground transition-colors focus-visible:border-input focus-visible:bg-secondary focus-visible:ring-0"
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 8,
                        message: "Password must be at least 8 characters",
                      },
                    })}
                  />

                  {errors.password ? (
                    <FieldDescription className="text-rose-700 dark:text-rose-400">
                      {errors.password.message}
                    </FieldDescription>
                  ) : (
                    <FieldDescription className="text-muted-foreground">At least 8 characters.</FieldDescription>
                  )}
                </Field>

                <Field>
                  <FieldLabel htmlFor="confirm-password" className="text-foreground">Confirm Password</FieldLabel>

                  <Input
                    id="confirm-password"
                    type="password" autoComplete="new-password"
                    disabled={loading}
                    className="h-11 border-border bg-secondary text-foreground transition-colors focus-visible:border-input focus-visible:bg-secondary focus-visible:ring-0"
                    {...register("confirmPassword", {
                      required: "Confirm password is required",
                      validate: (value) => value === password || "Passwords do not match",
                    })}
                  />

                  {errors.confirmPassword && (
                    <FieldDescription className="text-rose-700 dark:text-rose-400">
                      {errors.confirmPassword.message}
                    </FieldDescription>
                  )}
                </Field>
              </div>

              {/* Submit Button */}
              {error && (
                <p role="alert" className="rounded-md border border-rose-500/30 bg-rose-500/5 p-3 text-sm text-rose-800 dark:text-rose-300">
                  {error}
                </p>
              )}
              <Field>
                <Button
                  type="submit"
                  className="h-11 w-full rounded-xl bg-primary text-sm font-bold text-primary-foreground transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/90 shadow-sm cursor-pointer"
                  disabled={loading}
                >
                  {loading ? "Creating account…" : "Create account"}
                </Button>
              </Field>

              <GoogleAccessButton disabled={loading} onClick={() => googleAccess("signup")} />

              <FieldDescription className="text-center text-muted-foreground">
                Already have an account?{" "}
                <Link
                  href={inquiry ? "/login?inquiry=" + inquiry : "/login"}
                  className="text-foreground underline underline-offset-4 transition-colors hover:text-foreground"
                >
                  Sign in
                </Link>
              </FieldDescription>
            </FieldGroup>
          </form>

          <div className="relative hidden border-l border-border bg-background md:block">
            <Image
              src="/japnese-bg-desktop.webp"
              fill
              sizes="(min-width: 768px) 50vw, 0vw"
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </CardContent>
      </Card>

      <FieldDescription className="px-6 text-center text-xs text-muted-foreground">
        By clicking continue, you agree to our <Link href="/terms" className="text-muted-foreground hover:text-foreground">Terms of Service</Link> and{" "}
        <Link href="/privacy" className="text-muted-foreground hover:text-foreground">Privacy Policy</Link>.
      </FieldDescription>
    </div>
  );
}


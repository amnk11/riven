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
import Link from "next/link";
import Image from "next/image";

type LoginFormValues = {
  email: string;
  password: string;
};

export function LoginForm({ inquiry, className, ...props }: React.ComponentProps<"div"> & { inquiry?: string }) {
  const { loading, error, emailAccess, googleAccess } = useAccountAccess(inquiry);
  const { register, handleSubmit } = useForm<LoginFormValues>();
  return (
    <div className={cn("flex flex-col gap-5", className)} {...props}>
      <Card className="overflow-hidden rounded-xl border border-border bg-card p-0 text-foreground shadow-md backdrop-blur-xl">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form onSubmit={handleSubmit(emailAccess)} className="p-5 sm:p-7 lg:p-9">
            <FieldGroup className="gap-5">
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold tracking-[-0.035em] text-foreground">Welcome back</h1>
                <p className="text-balance text-sm text-muted-foreground">Sign in to your workspace</p>
              </div>


              <Field>
                <FieldLabel htmlFor="email" className="text-foreground">Email</FieldLabel>
                <Input
                  id="email"
                  type="email" autoComplete="email" spellCheck={false}
                  placeholder="m@example.com"
                  required
                  disabled={loading}
                  className="h-11 border-border bg-secondary text-foreground text-base md:text-sm placeholder:text-muted-foreground transition-colors focus-visible:border-input focus-visible:bg-secondary focus-visible:ring-0"
                  {...register("email")}
                />
              </Field>

              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password" className="text-foreground">Password</FieldLabel>
                  <Link
                    href="/forgot-password"
                    className="ml-auto text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                  >
                    Forgot your password?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password" autoComplete="current-password"
                  required
                  disabled={loading}
                  className="h-11 border-border bg-secondary text-foreground text-base md:text-sm placeholder:text-muted-foreground transition-colors focus-visible:border-input focus-visible:bg-secondary focus-visible:ring-0"
                  {...register("password")}
                />
              </Field>

              {error && (
                <p role="alert" className="rounded-md border border-rose-500/30 bg-rose-500/5 p-3 text-sm text-rose-800 dark:text-rose-300">
                  {error}
                </p>
              )}
              <Field>
                <Button
                  type="submit"
                  disabled={loading}
                  className="h-11 w-full rounded-xl bg-primary text-sm font-bold text-primary-foreground transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/90 shadow-sm cursor-pointer"
                >
                  {loading ? "Signing in…" : "Sign in"}
                </Button>
              </Field>

              <GoogleAccessButton disabled={loading} onClick={() => googleAccess("login")} />

              <FieldDescription className="text-center text-muted-foreground">
                Don&apos;t have an account?{" "}
                <Link
                  href={inquiry ? "/signup?inquiry=" + inquiry : "/signup"}
                  className="text-foreground underline underline-offset-4 transition-colors hover:text-foreground"
                >
                  Sign up
                </Link>
              </FieldDescription>
            </FieldGroup>
          </form>

          <div className="relative hidden border-l border-border bg-background md:block">
            <Image
              src="/japnese-bg-desktop.webp"
              alt=""
              fill
              sizes="(min-width: 768px) 50vw, 0vw"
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


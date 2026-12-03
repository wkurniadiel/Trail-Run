"use client";

import { LoaderCircle } from "lucide-react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  credentialsSchema,
  emailSchema,
  registerSchema,
  resetPasswordSchema,
  tokenSchema,
} from "@/features/auth/validation";
import { getAuthCopy } from "@/features/auth/copy";
import type { Locale } from "@/lib/i18n/config";

type Mode = "login" | "register" | "forgot" | "reset" | "verify";

export function AuthForm({
  locale,
  mode,
  token,
}: {
  locale: Locale;
  mode: Mode;
  token?: string;
}) {
  const copy = getAuthCopy(locale);
  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true";
  const router = useRouter();
  const [message, setMessage] = useState<string>();
  const form = useForm<Record<string, string>>({
    defaultValues: {
      name: "",
      username: "",
      email: "",
      password: "",
      token: token ?? "",
    },
  });

  async function onSubmit(values: Record<string, string>) {
    setMessage(undefined);
    const schema =
      mode === "register"
        ? registerSchema
        : mode === "forgot"
          ? emailSchema
          : mode === "reset"
            ? resetPasswordSchema
            : mode === "verify"
              ? tokenSchema
              : credentialsSchema;
    if (!schema.safeParse(values).success) {
      setMessage(copy.error);
      return;
    }
    if (mode === "login") {
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });
      if (result?.error) {
        setMessage(copy.error);
        return;
      }
      router.push(`/${locale}/onboarding`);
      router.refresh();
      return;
    }
    const endpoint =
      mode === "register"
        ? "register"
        : mode === "forgot"
          ? "forgot-password"
          : mode === "reset"
            ? "reset-password"
            : "verify-email";
    const response = await fetch(`/api/v1/auth/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!response.ok) {
      setMessage(copy.error);
      return;
    }
    if (mode === "register") setMessage(copy.successRegister);
    else if (mode === "forgot") setMessage(copy.genericReset);
    else router.push(`/${locale}/login`);
  }

  const field = (
    name: string,
    label: string,
    type = "text",
    autoComplete?: string,
  ) => (
    <label className="grid gap-2 text-sm font-semibold" key={name}>
      {label}
      <input
        className="min-h-11 rounded-xl border border-border bg-background px-3 font-normal outline-none focus:ring-2 focus:ring-ring"
        type={type}
        autoComplete={autoComplete}
        {...form.register(name)}
      />
      {form.formState.errors[name]?.message && (
        <span className="text-xs text-red-700 dark:text-red-300">
          {String(form.formState.errors[name]?.message)}
        </span>
      )}
    </label>
  );

  return (
    <form
      className="grid gap-4"
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      {mode === "register" && field("name", copy.name, "text", "name")}
      {mode === "register" &&
        field("username", copy.username, "text", "username")}
      {(mode === "login" || mode === "register" || mode === "forgot") &&
        field("email", copy.email, "email", "email")}
      {(mode === "login" || mode === "register" || mode === "reset") &&
        field(
          "password",
          copy.password,
          "password",
          mode === "login" ? "current-password" : "new-password",
        )}
      {(mode === "register" || mode === "reset") && (
        <p className="-mt-2 text-xs leading-5 text-muted-foreground">
          {copy.passwordHint}
        </p>
      )}
      {message && (
        <p aria-live="polite" className="rounded-xl bg-muted p-3 text-sm">
          {message}
        </p>
      )}
      <Button disabled={form.formState.isSubmitting} type="submit">
        {form.formState.isSubmitting && (
          <LoaderCircle className="size-4 animate-spin" />
        )}
        {mode === "login"
          ? copy.login
          : mode === "register"
            ? copy.register
            : mode === "verify"
              ? copy.verify
              : mode === "reset"
                ? copy.reset
                : copy.send}
      </Button>
      {mode === "login" && (
        <>
          {googleEnabled && (
            <Button
              onClick={() =>
                signIn("google", { callbackUrl: `/${locale}/onboarding` })
              }
              type="button"
              variant="outline"
            >
              {copy.google}
            </Button>
          )}
          <Link
            className="text-center text-sm font-semibold text-primary"
            href={`/${locale}/forgot-password`}
          >
            {copy.forgot}
          </Link>
          <p className="text-center text-sm text-muted-foreground">
            {copy.noAccount}{" "}
            <Link
              className="font-semibold text-primary"
              href={`/${locale}/register`}
            >
              {copy.register}
            </Link>
          </p>
        </>
      )}
      {mode === "register" && (
        <p className="text-center text-sm text-muted-foreground">
          {copy.hasAccount}{" "}
          <Link
            className="font-semibold text-primary"
            href={`/${locale}/login`}
          >
            {copy.login}
          </Link>
        </p>
      )}
    </form>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { getAuthCopy } from "@/features/auth/copy";
import { profileSchema, type ProfileInput } from "@/features/auth/validation";
import type { Locale } from "@/lib/i18n/config";

const interests = [
  "HIKING",
  "CAMPING",
  "MOUNTAINEERING",
  "TRAIL_RUNNING",
  "ROAD_RUNNING",
  "JOGGING",
  "MARATHON",
  "ULTRAMARATHON",
  "RECOVERY",
  "NUTRITION",
] as const;

export function ProfileForm({
  locale,
  initial,
}: {
  locale: Locale;
  initial: ProfileInput;
}) {
  const copy = getAuthCopy(locale);
  const router = useRouter();
  const [message, setMessage] = useState<string>();
  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: initial,
  });
  async function submit(values: ProfileInput) {
    setMessage(undefined);
    const response = await fetch("/api/v1/me/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!response.ok) {
      setMessage(copy.error);
      return;
    }
    setMessage(copy.saved);
    router.push(`/${locale}/settings/profile`);
    router.refresh();
  }
  const input = (
    name: "displayName" | "username" | "city" | "region",
    label: string,
  ) => (
    <label className="grid gap-2 text-sm font-semibold">
      {label}
      <input
        className="min-h-11 rounded-xl border bg-background px-3 font-normal outline-none focus:ring-2 focus:ring-ring"
        {...form.register(name)}
      />
      {form.formState.errors[name]?.message && (
        <span className="text-xs text-red-700">
          {form.formState.errors[name]?.message}
        </span>
      )}
    </label>
  );
  return (
    <form className="grid gap-5" onSubmit={form.handleSubmit(submit)}>
      {input("displayName", copy.name)}
      {input("username", copy.username)}
      <div className="grid gap-5 sm:grid-cols-2">
        {input("city", copy.city)}
        {input("region", copy.region)}
      </div>
      <label className="grid gap-2 text-sm font-semibold">
        {copy.bio}
        <textarea
          className="min-h-28 rounded-xl border bg-background p-3 font-normal outline-none focus:ring-2 focus:ring-ring"
          {...form.register("bio")}
        />
      </label>
      <fieldset>
        <legend className="text-sm font-semibold">Interests</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {interests.map((interest) => (
            <label
              className="cursor-pointer rounded-full border px-3 py-2 text-xs font-semibold has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground"
              key={interest}
            >
              <input
                className="sr-only"
                type="checkbox"
                value={interest}
                {...form.register("interests")}
              />
              {interest.replaceAll("_", " ")}
            </label>
          ))}
        </div>
      </fieldset>
      {message && (
        <p aria-live="polite" className="rounded-xl bg-muted p-3 text-sm">
          {message}
        </p>
      )}
      <Button disabled={form.formState.isSubmitting} type="submit">
        {form.formState.isSubmitting && (
          <LoaderCircle className="animate-spin" />
        )}
        {copy.save}
      </Button>
    </form>
  );
}

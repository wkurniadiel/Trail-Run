"use client";

import { LogOut, UserRound } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

export function AuthMenu({
  locale,
  joinLabel,
}: {
  locale: Locale;
  joinLabel: string;
}) {
  const { status } = useSession();
  if (status === "loading")
    return (
      <span
        aria-hidden="true"
        className="hidden h-11 w-28 animate-pulse rounded-full bg-muted sm:block"
      />
    );
  if (status === "authenticated")
    return (
      <div className="hidden items-center gap-1 sm:flex">
        <Link
          aria-label="Profile"
          className={buttonVariants({ variant: "ghost", size: "icon" })}
          href={`/${locale}/settings/profile`}
        >
          <UserRound />
        </Link>
        <Button
          aria-label="Logout"
          onClick={() => signOut({ callbackUrl: `/${locale}` })}
          size="icon"
          variant="ghost"
        >
          <LogOut />
        </Button>
      </div>
    );
  return (
    <Link
      className={cn(
        buttonVariants({ variant: "primary" }),
        "hidden sm:inline-flex",
      )}
      href={`/${locale}/register`}
    >
      {joinLabel}
    </Link>
  );
}

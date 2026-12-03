"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error", { digest: error.digest });
  }, [error]);
  return (
    <main className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <h1 className="text-3xl font-extrabold">
          Perjalanan terhenti sementara
        </h1>
        <p className="mt-3 text-muted-foreground">
          Terjadi kendala yang tidak terduga. Silakan coba lagi.
        </p>
        <button
          className="mt-8 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground"
          onClick={reset}
          type="button"
        >
          Coba lagi
        </button>
      </div>
    </main>
  );
}

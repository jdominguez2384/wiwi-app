"use client";

import { useEffect } from "react";
import Link from "next/link";
import { WiwiMark } from "../components/WiwiMark";
import { RefreshCw } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("WIWI route error", error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
      <div className="w-full max-w-lg text-center">
        <WiwiMark className="street-mark mx-auto" />
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.24em] text-orange-200">
          WIWI
        </p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">
          This screen couldn’t load.
        </h1>
        <p className="mt-4 text-sm leading-7 text-slate-400">
          Try loading this screen again. If the problem continues, contact WIWI support.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
          >
            <RefreshCw className="h-4 w-4" />
            Try again
          </button>
          <Link
            href="/support"
            className="inline-flex flex-1 items-center justify-center rounded-2xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-sky-400"
          >
            Contact support
          </Link>
        </div>
      </div>
    </main>
  );
}

import Link from "next/link";
import { NightDrive } from "../components/NightDrive";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
      <div className="w-full max-w-lg text-center">
        <NightDrive />
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.24em] text-sky-300">
          404 · Page not found
        </p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">
          Looks like a wrong turn.
        </h1>
        <p className="mt-4 text-sm leading-7 text-slate-400">
          The page may have moved, or the link may no longer be available.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to WIWI
        </Link>
      </div>
    </main>
  );
}

"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Globe } from "lucide-react";
import type { Language } from "../lib/translations";
import { cx } from "../lib/ui";
import { WiwiMark } from "./WiwiMark";

export function WiwiShell({
  language,
  setLanguage,
  children,
  navActions,
  mobileNavigation,
  languageDisabled = false,
  showLanguageControls = true,
  contentClassName,
}: {
  language: Language;
  setLanguage: (lang: Language) => void;
  children: ReactNode;
  navActions?: ReactNode;
  mobileNavigation?: ReactNode;
  languageDisabled?: boolean;
  showLanguageControls?: boolean;
  contentClassName?: string;
}) {
  const isSpanish = language === "es";

  return (
    <main
      className={cx(
        "cab min-h-screen text-white",
        mobileNavigation ? "signed-in" : "public-page"
      )}
    >
      <div className="relative z-10">
        <nav className="masthead sticky top-0 z-50 border-b border-slate-800/60 bg-slate-950/80 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:gap-4 sm:px-6 lg:px-8">
            <Link href={mobileNavigation ? "/dashboard" : "/"} aria-label="WIWI" className="brand">
              <WiwiMark className="street-mark" />
              <span>Was It Worth It?</span>
            </Link>

            <div className="flex min-w-0 items-center justify-end gap-2">
              {showLanguageControls ? (
                <>
                  <div className="hidden items-center gap-2 rounded-full border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-400 sm:inline-flex">
                    <Globe className="h-3.5 w-3.5" />
                    <span>{isSpanish ? "Idioma" : "Language"}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setLanguage("en")}
                    disabled={languageDisabled}
                    className={cx(
                      "rounded-xl border px-4 py-2 text-sm transition disabled:opacity-60",
                      language === "en"
                        ? "border-sky-400 bg-sky-500 text-black"
                        : "border-slate-700 bg-slate-950 text-white hover:border-sky-500/40"
                    )}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage("es")}
                    disabled={languageDisabled}
                    className={cx(
                      "rounded-xl border px-4 py-2 text-sm transition disabled:opacity-60",
                      language === "es"
                        ? "border-sky-400 bg-sky-500 text-black"
                        : "border-slate-700 bg-slate-950 text-white hover:border-sky-500/40"
                    )}
                  >
                    ES
                  </button>
                </>
              ) : null}

              {mobileNavigation && !showLanguageControls && (
                <button
                  type="button"
                  className="quick-language lg:hidden"
                  disabled={languageDisabled}
                  onClick={() => setLanguage(isSpanish ? "en" : "es")}
                >
                  <Globe size={16} />
                  {isSpanish ? "English" : "Español"}
                </button>
              )}
              {navActions}
            </div>
          </div>
        </nav>

        {mobileNavigation}

        <div
          className={cx(
            "workspace mx-auto max-w-7xl px-4 py-6 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:px-6 lg:pb-[calc(2rem+env(safe-area-inset-bottom))] lg:px-8",
            contentClassName
          )}
        >
          {children}
        </div>
      </div>
    </main>
  );
}

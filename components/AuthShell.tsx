"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { NightDrive } from "./NightDrive";
import { WiwiMark } from "./WiwiMark";
import type { Language } from "../lib/translations";
type AuthShellProps = {
  language: Language;
  setLanguage: (lang: Language) => void;
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  sideEyebrow?: string;
  sideTitle?: ReactNode;
  sideDescription?: ReactNode;
  sideActionHref?: string;
  sideActionLabel?: string;
  disabled?: boolean;
};

export function AuthShell({
  language,
  setLanguage,
  eyebrow,
  title,
  description,
  children,
  footer,
  sideEyebrow,
  sideTitle,
  sideDescription,
  sideActionHref,
  sideActionLabel,
  disabled = false,
}: AuthShellProps) {
  const isSpanish = language === "es";

  return (
    <main className="street access">
      <header>
        <Link href="/" className="brand" aria-label="WIWI">
          <WiwiMark className="street-mark" />
          <span>Was It Worth It?</span>
        </Link>
        <nav>
          <button disabled={disabled} onClick={() => setLanguage(isSpanish ? "en" : "es")}>
            {isSpanish ? "English" : "Español"}
          </button>
        </nav>
      </header>
      <div className="access-grid">
        <aside>
          <div className="stamp">{sideEyebrow || "WIWI"}</div>
          <h2>{sideTitle || (isSpanish ? "¿Valió la pena?" : "Was it worth it?")}</h2>
          {sideDescription && <p className="lead">{sideDescription}</p>}
          {sideActionHref && sideActionLabel && (
            <Link href={sideActionHref}>
              {sideActionLabel} <ArrowRight size={18} />
            </Link>
          )}
          <NightDrive />
        </aside>
        <section>
          <div className="stamp">{eyebrow}</div>
          <h1>{title}</h1>
          <p className="intro">{description}</p>
          {children}
          {footer && <div className="account-links">{footer}</div>}
        </section>
      </div>
    </main>
  );
}

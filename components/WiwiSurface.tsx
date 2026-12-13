"use client";

import type { ReactNode } from "react";
import { cx } from "../lib/ui";

export function Panel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cx(
        "rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-7",
        className
      )}
    >
      {children}
    </section>
  );
}

export function InputLabel({
  children,
  htmlFor,
  icon,
}: {
  children: ReactNode;
  htmlFor?: string;
  icon?: ReactNode;
}) {
  return (
    <label
      className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300"
      htmlFor={htmlFor}
    >
      {icon}
      <span>{children}</span>
    </label>
  );
}

export function MessageBanner({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cx(
        "rounded-2xl border border-sky-500/20 bg-sky-500/10 px-5 py-4 text-sm text-sky-100",
        className
      )}
    >
      {children}
    </div>
  );
}

export function PageHero({
  eyebrowContent,
  title,
  description,
  actions,
  children,
  className,
  decoration,
}: {
  eyebrowContent?: ReactNode;
  title: ReactNode;
  description: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  decoration?: ReactNode;
}) {
  return (
    <header className={cx("page-head", className)}>
      {decoration}

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          {eyebrowContent ? (
            <div className="inline-flex items-center gap-2 text-sky-300">
              {eyebrowContent}
            </div>
          ) : null}

          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {title}
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
            {description}
          </p>
        </div>

        {actions ? (
          <div className="hero-actions flex flex-wrap gap-2">{actions}</div>
        ) : null}
      </div>

      {children ? <div className="relative mt-8">{children}</div> : null}
    </header>
  );
}

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { History, Plus } from "lucide-react";
import { AuthGuard } from "../../components/AuthGuard";
import { WiwiAppNav, WiwiMobileTabs } from "../../components/WiwiAppNav";
import { WiwiShell } from "../../components/WiwiShell";
import { PageHero, Panel } from "../../components/WiwiSurface";
import { useLanguage } from "../../components/LanguageProvider";
import { useSettings } from "../../components/SettingsProvider";
import { useShifts } from "../../components/ShiftProvider";
import {
  computeShiftMetrics,
  formatDateLabel,
  getAppBreakdown,
  getBestShift,
  getShiftTotals,
  getWeeklyTotals,
} from "../../lib/shiftMetrics";
import { formatMoney } from "../../lib/ui";

export default function InsightsPage() {
  const { language, setLanguage } = useLanguage();
  const { shifts, isLoadingShifts } = useShifts();
  const { settings, isLoadingSettings } = useSettings();
  const isSpanish = language === "es";
  const locale = isSpanish ? "es-US" : "en-US";

  const computedShifts = useMemo(
    () => computeShiftMetrics(shifts, settings),
    [settings, shifts]
  );
  const totals = useMemo(() => getShiftTotals(computedShifts), [computedShifts]);
  const weeklyTotals = useMemo(
    () => getWeeklyTotals(computedShifts, settings.weeklyGoal),
    [computedShifts, settings.weeklyGoal]
  );
  const bestShift = useMemo(() => getBestShift(computedShifts), [computedShifts]);
  const [rank, setRank] = useState<"net" | "hourly">("hourly");
  const apps = useMemo(
    () => getAppBreakdown(computedShifts).sort((a, b) => b[rank] - a[rank]),
    [computedShifts, rank]
  );
  const high = Math.max(0, ...apps.map((app) => app[rank]));
  const low = Math.min(0, ...apps.map((app) => app[rank]));
  const scale = high - low || 1;
  const es = isSpanish;
  const fuelPerMile = settings.mpg > 0 ? settings.gasPrice / settings.mpg : 0;
  if (isLoadingShifts || isLoadingSettings) {
    return (
      <AuthGuard>
        <WiwiShell
          language={language}
          setLanguage={setLanguage}
          showLanguageControls={false}
          navActions={<WiwiAppNav language={language} />}
          mobileNavigation={<WiwiMobileTabs language={language} />}
        >
          <Panel>
            <div className="flex items-center gap-3">
              <div className="h-3 w-3 animate-pulse rounded-full bg-sky-400" />
              <p className="text-sm text-slate-300">
                {isSpanish ? "Cargando tus análisis..." : "Loading your insights..."}
              </p>
            </div>
          </Panel>
        </WiwiShell>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <WiwiShell
        language={language}
        setLanguage={setLanguage}
        showLanguageControls={false}
        navActions={<WiwiAppNav language={language} />}
        mobileNavigation={<WiwiMobileTabs language={language} />}
      >
        <PageHero
          title={isSpanish ? "Análisis de ingresos" : "Earnings insights"}
          description={
            isSpanish
              ? "Compara apps, gastos y tus mejores turnos."
              : "Compare apps, expenses and your best shifts."
          }
          actions={
            <>
              <Link
                href="/history"
                className="desktop-action inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-950/80 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-sky-500/40 hover:text-white"
              >
                <History className="h-4 w-4" />
                <span>{isSpanish ? "Ver historial" : "View history"}</span>
              </Link>
              <Link
                href="/add-shift"
                className="desktop-action inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-500 px-6 py-3 text-sm font-semibold text-black transition hover:bg-sky-400"
              >
                <Plus className="h-4 w-4" />
                <span>{isSpanish ? "Agregar turno" : "Add shift"}</span>
              </Link>
            </>
          }
        />

        <div className="report">
          <div className="totals">
            {(
              [
                [es ? "Neto acumulado" : "Lifetime net", formatMoney(totals.net)],
                [es ? "Por hora" : "Net per hour", formatMoney(totals.hourly)],
                [
                  es ? "Por turno" : "Net per shift",
                  formatMoney(totals.net / (computedShifts.length || 1)),
                ],
                [es ? "Turnos" : "Shifts", computedShifts.length],
              ] as const
            ).map(([label, value]) => (
              <div key={label}>
                {label}
                <b>{value}</b>
              </div>
            ))}
          </div>
          <section>
            <div className="rank">
              <h2>{es ? "Por app" : "By app"}</h2>
              <div>
                <button aria-pressed={rank === "hourly"} onClick={() => setRank("hourly")}>
                  {es ? "Por hora" : "Hourly"}
                </button>
                <button aria-pressed={rank === "net"} onClick={() => setRank("net")}>
                  {es ? "Neto" : "Total net"}
                </button>
              </div>
            </div>
            {apps.length === 0 && (
              <p>
                {es
                  ? "Agrega un turno para comparar apps."
                  : "Log a shift to start comparing apps."}
              </p>
            )}
            {apps.map((a) => (
              <div className="app-bar" key={a.appName}>
                <b>{a.appName}</b>
                <b>
                  {formatMoney(a[rank])}
                  {rank === "hourly" ? "/h" : ""}
                </b>
                <div aria-hidden="true">
                  {low < 0 && high > 0 && (
                    <span
                      className="zero-axis"
                      style={{ left: (-100 * low) / scale + "%" }}
                    />
                  )}
                  <i
                    style={{
                      left: (100 * (Math.min(0, a[rank]) - low)) / scale + "%",
                      width: (100 * Math.abs(a[rank])) / scale + "%",
                      background: a[rank] < 0 ? "#ffab95" : "var(--lime)",
                    }}
                  />
                </div>
                <small>
                  {a.shiftCount}{" "}
                  {es
                    ? a.shiftCount === 1
                      ? "turno"
                      : "turnos"
                    : a.shiftCount === 1
                    ? "shift"
                    : "shifts"}{" "}
                  · {a.totalHours.toFixed(1)} h
                </small>
                <small>
                  {rank === "hourly" ? formatMoney(a.net) : formatMoney(a.hourly) + "/h"}
                </small>
              </div>
            ))}
          </section>
          <section>
            <h2>{es ? "Resumen histórico" : "All-time breakdown"}</h2>
            <dl>
              {(
                [
                  [es ? "Ingresos brutos" : "Gross pay", formatMoney(totals.gross)],
                  [es ? "Gasolina" : "Fuel", formatMoney(-totals.fuel)],
                  [es ? "Reserva fiscal" : "Tax set-aside", formatMoney(-totals.taxes)],
                  [
                    es ? "Otros gastos" : "Other expenses",
                    formatMoney(-totals.otherExpenses),
                  ],
                  [es ? "Tiempo" : "Time", totals.totalHours.toFixed(1) + " h"],
                  [es ? "Distancia" : "Distance", totals.totalMiles.toFixed(1) + " mi"],
                ] as const
              ).map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            {bestShift && (
              <div className="best">
                <span className="stamp">
                  {es ? "Mejor turno por hora" : "Best hourly rate"}
                </span>
                <b>
                  {bestShift.appName} · {formatMoney(bestShift.hourly)}/h
                </b>
                {formatDateLabel(bestShift.date, locale)} · {formatMoney(bestShift.net)}{" "}
                {es ? "netos" : "net"}
              </div>
            )}
          </section>
          <section>
            <h2>{es ? "Meta semanal" : "Weekly goal"}</h2>
            {settings.weeklyGoal > 0 ? (
              <p>
                {formatMoney(weeklyTotals.net)} / {formatMoney(settings.weeklyGoal)}
              </p>
            ) : (
              <p>
                <Link href="/settings">
                  {es ? "Fijar una meta" : "Set a weekly goal"} ↗
                </Link>
              </p>
            )}
            {settings.weeklyGoal > 0 && (
              <>
                <progress
                  max={100}
                  value={Math.max(0, weeklyTotals.progress)}
                  aria-label={es ? "Meta" : "Goal"}
                />
                <p>
                  {Math.floor(Math.max(0, weeklyTotals.progress))}% ·{" "}
                  {weeklyTotals.remaining > 0
                    ? formatMoney(weeklyTotals.remaining) +
                      (es ? " para la meta" : " remaining")
                    : es
                    ? "Meta alcanzada"
                    : "Goal reached"}
                </p>
              </>
            )}
          </section>
          <section>
            <h2>{es ? "Costos actuales" : "Current rates"}</h2>
            <p>
              {settings.mpg} mpg · {formatMoney(settings.gasPrice)}/gal ·{" "}
              {formatMoney(fuelPerMile)}/mi
            </p>
            <Link href="/settings">
              {es ? "Reserva fiscal" : "Tax set-aside"} ·{" "}
              {Number((settings.taxRate * 100).toFixed(2))}% ↗
            </Link>
          </section>
        </div>
      </WiwiShell>
    </AuthGuard>
  );
}

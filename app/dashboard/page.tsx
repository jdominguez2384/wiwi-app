"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, ArrowUpRight } from "lucide-react";
import { AuthGuard } from "../../components/AuthGuard";
import { WiwiAppNav, WiwiMobileTabs } from "../../components/WiwiAppNav";
import { WiwiShell } from "../../components/WiwiShell";
import { Panel } from "../../components/WiwiSurface";
import { useLanguage } from "../../components/LanguageProvider";
import { useSettings } from "../../components/SettingsProvider";
import { useShifts } from "../../components/ShiftProvider";
import {
  computeShiftMetrics,
  formatDateLabel,
  getLatestShift,
  getDailyBreakdown,
  getShiftTotals,
  getWeeklyTotals,
} from "../../lib/shiftMetrics";
import { formatMoney } from "../../lib/ui";

export default function DashboardPage() {
  const { language, setLanguage } = useLanguage();
  const { shifts, isLoadingShifts } = useShifts();
  const { settings, isLoadingSettings } = useSettings();
  const isSpanish = language === "es";
  const locale = isSpanish ? "es-US" : "en-US";

  const computedShifts = useMemo(
    () => computeShiftMetrics(shifts, settings),
    [settings, shifts]
  );
  const weeklyTotals = useMemo(
    () => getWeeklyTotals(computedShifts, settings.weeklyGoal),
    [computedShifts, settings.weeklyGoal]
  );
  const lifetimeTotals = useMemo(() => getShiftTotals(computedShifts), [computedShifts]);
  const latestShift = useMemo(() => getLatestShift(computedShifts), [computedShifts]);

  const [selectedDate, selectDate] = useState<string | null>(null);
  const days = useMemo(() => getDailyBreakdown(computedShifts), [computedShifts]);
  const selected = days.find((d) => d.key === selectedDate);
  const breakdown = selected ?? weeklyTotals;
  const high = Math.max(0, ...days.map((d) => d.net));
  const low = Math.min(0, ...days.map((d) => d.net));
  const span = high - low || 1;
  const shortDate = (day: Date) =>
    day.toLocaleDateString(locale, { month: "short", day: "numeric" });
  const weeklyHourly = weeklyTotals.hourly;
  const es = isSpanish;

  const verdict = !weeklyTotals.shiftCount
    ? es
      ? "Sin turnos"
      : "No shifts yet"
    : weeklyHourly >= 20
    ? es
      ? "Valió la pena"
      : "Worth it"
    : weeklyHourly >= 14
    ? es
      ? "Casi"
      : "Close call"
    : es
    ? "Cuestionable"
    : "Needs work";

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
                {isSpanish ? "Cargando tus datos..." : "Loading your WIWI data..."}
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
        <div className="meter">
          <div className="row">
            <div>
              <h1>{es ? "Esta semana" : "This week"}</h1>
              <span className="week-date">
                {shortDate(days[0].day)} – {shortDate(days[6].day)}
              </span>
            </div>
            <Link href="/add-shift" className="go">
              <Plus size={18} />
              {es ? "Agregar turno" : "Add shift"}
            </Link>
          </div>
          <div className="meter-grid">
            <section className="rate">
              <div className="stamp">{es ? "Pago neto por hora" : "Real hourly pay"}</div>
              <div className="fare">
                {weeklyTotals.totalHours ? (
                  <>
                    {formatMoney(weeklyHourly)}
                    <small>{es ? "/hora" : "/hr"}</small>
                  </>
                ) : (
                  "—"
                )}
              </div>
              <div className="row">
                <b>{verdict}</b>
                <span>
                  {weeklyTotals.shiftCount}{" "}
                  {es
                    ? weeklyTotals.shiftCount === 1
                      ? "turno"
                      : "turnos"
                    : weeklyTotals.shiftCount === 1
                    ? "shift"
                    : "shifts"}{" "}
                  · {weeklyTotals.totalHours.toFixed(1)} h
                </span>
              </div>
              <div className="goal">
                <div className="row">
                  <span>{es ? "Meta semanal" : "Weekly goal"}</span>
                  <Link href="/settings">
                    {settings.weeklyGoal > 0
                      ? formatMoney(settings.weeklyGoal)
                      : es
                      ? "Fijar meta"
                      : "Set goal"}{" "}
                    ↗
                  </Link>
                </div>
                {settings.weeklyGoal > 0 && (
                  <>
                    <progress
                      max={100}
                      value={Math.max(0, weeklyTotals.progress)}
                      aria-label={es ? "Meta semanal" : "Weekly goal"}
                    />
                    <div className="row">
                      <b>{Math.floor(Math.max(0, weeklyTotals.progress))}%</b>
                      <span>
                        {weeklyTotals.remaining > 0
                          ? formatMoney(weeklyTotals.remaining) +
                            (es ? " para la meta" : " to go")
                          : es
                          ? "Meta alcanzada"
                          : "Goal reached"}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </section>
            <section className="ledger">
              <div className="row">
                <h2>
                  {selected ? shortDate(selected.day) : es ? "Desglose" : "Breakdown"}
                </h2>
                {selected ? (
                  <button onClick={() => selectDate(null)}>
                    {es ? "Ver semana" : "Show week"}
                  </button>
                ) : (
                  <span>{es ? "Elige un día" : "Select a day"}</span>
                )}
              </div>
              <div
                className="week-bars"
                aria-label={es ? "Neto diario" : "Daily net"}
                role="group"
              >
                {days.map((day) => (
                  <button
                    key={day.key}
                    type="button"
                    aria-pressed={day.key === selectedDate}
                    aria-label={shortDate(day.day) + ", " + formatMoney(day.net)}
                    onClick={() => selectDate(day.key === selectedDate ? null : day.key)}
                  >
                    <span>
                      <i
                        data-loss={day.net < 0}
                        style={{
                          bottom: ((Math.min(0, day.net) - low) / span) * 100 + "%",
                          height: (Math.abs(day.net) / span) * 100 + "%",
                        }}
                      />
                    </span>
                    {day.day
                      .toLocaleDateString(locale, { weekday: "short" })
                      .replace(".", "")}
                  </button>
                ))}
              </div>
              <div className="row net" aria-live="polite">
                {selected
                  ? es
                    ? "Neto del día"
                    : "Day net"
                  : es
                  ? "Neto semanal"
                  : "Weekly net"}
                <b>{formatMoney(breakdown.net)}</b>
              </div>
              <div className="row">
                {es ? "Ingresos brutos" : "Gross pay"}
                <b>{formatMoney(breakdown.gross)}</b>
              </div>
              <div className="row">
                {es ? "Gasolina" : "Fuel"}
                <b>{formatMoney(-breakdown.fuel)}</b>
              </div>
              <div className="row">
                {es ? "Reserva fiscal" : "Tax set-aside"}
                <b>{formatMoney(-breakdown.taxes)}</b>
              </div>
              <div className="row">
                {es ? "Otros gastos" : "Other expenses"}
                <b>{formatMoney(-breakdown.otherExpenses)}</b>
              </div>

              <Link href="/insights">
                {es ? "Ver análisis" : "View insights"} <ArrowUpRight size={17} />
              </Link>
            </section>
          </div>
          <div className="row">
            <h2>{es ? "Último turno" : "Latest shift"}</h2>
            <Link href="/history">{es ? "Historial" : "History"} ↗</Link>
          </div>
          {latestShift ? (
            <Link
              className="last"
              href={"/edit-shift?id=" + encodeURIComponent(latestShift.id)}
            >
              <div>
                <b>{latestShift.appName}</b>
                <small>{formatDateLabel(latestShift.date, locale)}</small>
              </div>
              <div>
                {latestShift.milesDriven.toFixed(1)} mi
                <small>{latestShift.hoursWorked.toFixed(1)} h</small>
              </div>
              <div>
                <b>{formatMoney(latestShift.net)}</b>
                <small>{formatMoney(latestShift.hourly)}/h</small>
              </div>
            </Link>
          ) : (
            <p>
              {es
                ? "Agrega un turno para ver cuánto te quedó."
                : "Add a shift to see what you took home."}
            </p>
          )}
          {computedShifts.length > 0 && (
            <div className="lifetime">
              <span>
                {es ? "Promedio" : "All-time average"}{" "}
                <b>{formatMoney(lifetimeTotals.hourly)}/h</b>
              </span>
              <span>
                {es ? "Turnos" : "Total shifts"} <b>{computedShifts.length}</b>
              </span>
              <span>
                {es ? "Neto total" : "Lifetime net"}{" "}
                <b>{formatMoney(lifetimeTotals.net)}</b>
              </span>
            </div>
          )}
        </div>
      </WiwiShell>
    </AuthGuard>
  );
}

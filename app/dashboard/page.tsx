"use client";

import Link from "next/link";
import { useMemo } from "react";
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
  const lifetimeTotals = useMemo(
    () => getShiftTotals(computedShifts),
    [computedShifts]
  );
  const latestShift = useMemo(
    () => getLatestShift(computedShifts),
    [computedShifts]
  );

  const weeklyHourly =
    weeklyTotals.totalHours > 0 ? weeklyTotals.net / weeklyTotals.totalHours : 0;
  const es = isSpanish;
  const w = weeklyTotals;
  const verdict = !w.shiftCount ? (es ? "Sin turnos" : "No shifts yet")
    : weeklyHourly >= 20 ? (es ? "Valió la pena" : "Worth it")
    : weeklyHourly >= 14 ? (es ? "Casi" : "Close call")
    : (es ? "Cuestionable" : "Needs work");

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
            <h1>{es ? "Esta semana" : "This week"}</h1>
            <Link href="/add-shift" className="go"><Plus size={18}/>{es ? "Agregar turno" : "Add shift"}</Link>
          </div>
          <div className="meter-grid">
            <section className="rate">
              <div className="stamp">{es ? "Pago neto por hora" : "Real hourly pay"}</div>
              <div className="fare">{w.totalHours ? formatMoney(weeklyHourly) : "—"}<small>{es ? "/hora" : "/hr"}</small></div>
              <div className="row"><b>{verdict}</b><span>{w.shiftCount} {es ? (w.shiftCount === 1 ? "turno" : "turnos") : w.shiftCount === 1 ? "shift" : "shifts"} · {w.totalHours.toFixed(1)} h</span></div>
              <div className="goal">
                <div className="row"><span>{es ? "Meta semanal" : "Weekly goal"}</span>
                  <Link href="/settings">{settings.weeklyGoal > 0 ? formatMoney(settings.weeklyGoal) : es ? "Fijar meta" : "Set goal"} ↗</Link>
                </div>
                {settings.weeklyGoal > 0 && <>
                  <progress max={100} value={Math.max(0,w.progress)} aria-label={es ? "Meta semanal" : "Weekly goal"}/>
                  <div className="row"><b>{Math.floor(Math.max(0,w.progress))}%</b><span>{w.remaining > 0 ? formatMoney(w.remaining) + (es ? " para la meta" : " to go") : es ? "Meta alcanzada" : "Goal reached"}</span></div>
                </>}
              </div>
            </section>
            <section className="ledger">
              <h2>{es ? "Desglose" : "Earnings breakdown"}</h2>
              <div className="row">{es ? "Ingresos brutos" : "Gross pay"}<b>{formatMoney(w.gross)}</b></div>
              <div className="row">{es ? "Gasolina" : "Fuel"}<b>{formatMoney(-w.fuel)}</b></div>
              <div className="row">{es ? "Reserva fiscal" : "Tax set-aside"}<b>{formatMoney(-w.taxes)}</b></div>
              <div className="row">{es ? "Otros gastos" : "Other expenses"}<b>{formatMoney(-w.otherExpenses)}</b></div>
              <div className="row net">{es ? "Neto semanal" : "Weekly net"}<b>{formatMoney(w.net)}</b></div>
              <Link href="/insights">{es ? "Ver análisis" : "View insights"} <ArrowUpRight size={17}/></Link>
            </section>
          </div>
          <div className="row"><h2>{es ? "Último turno" : "Latest shift"}</h2><Link href="/history">{es ? "Historial" : "History"} ↗</Link></div>
          {latestShift ? <div className="last">
            <div><b>{latestShift.appName}</b><small>{formatDateLabel(latestShift.date,locale)}</small></div>
            <div>{latestShift.milesDriven.toFixed(1)} mi<small>{latestShift.hoursWorked.toFixed(1)} h</small></div>
            <div><b>{formatMoney(latestShift.net)}</b><small>{formatMoney(latestShift.hourly)}/h</small></div>
          </div> : <p>{es ? "Agrega un turno para ver cuánto te quedó." : "Add a shift to see what you took home."}</p>}
          <p>{computedShifts.length} {es ? (computedShifts.length === 1 ? "turno" : "turnos") + " en total · Neto acumulado" : (computedShifts.length === 1 ? "shift" : "shifts") + " all time · Lifetime net"} {formatMoney(lifetimeTotals.net)}</p>
        </div>
      </WiwiShell>
    </AuthGuard>
  );
}

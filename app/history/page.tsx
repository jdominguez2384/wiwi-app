"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  BarChart3,
  Calendar,
  Filter,
  Pencil,
  Plus,
  Search,
  Tags,
  Trash2,
} from "lucide-react";
import { AuthGuard } from "../../components/AuthGuard";
import { useAuth } from "../../components/AuthProvider";
import { WiwiAppNav, WiwiMobileTabs } from "../../components/WiwiAppNav";
import { WiwiShell } from "../../components/WiwiShell";
import { MessageBanner, PageHero, Panel } from "../../components/WiwiSurface";
import { useLanguage } from "../../components/LanguageProvider";
import { useSettings } from "../../components/SettingsProvider";
import { useShifts } from "../../components/ShiftProvider";
import { deleteUserShift } from "../../lib/data/shifts";
import {
  computeShiftMetrics,
  formatDateLabel,
  formatMonthLabel,
  getMonthKey,
  getShiftTotals,
} from "../../lib/shiftMetrics";
import { formatMoney } from "../../lib/ui";

export default function HistoryPage() {
  const { language, setLanguage } = useLanguage();
  const { shifts, removeShift, isLoadingShifts } = useShifts();
  const { settings, isLoadingSettings } = useSettings();
  const { user } = useAuth();
  const isSpanish = language === "es";
  const locale = isSpanish ? "es-US" : "en-US";

  const [message, setMessage] = useState("");
  const [selectedApp, setSelectedApp] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [shiftToDelete, setShiftToDelete] = useState<{
    id: string;
    appName: string;
    date: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const computedShifts = useMemo(
    () => computeShiftMetrics(shifts, settings),
    [settings, shifts]
  );

  const appOptions = useMemo(() => {
    const uniqueApps = Array.from(new Set(computedShifts.map((shift) => shift.appName)));
    return uniqueApps.sort((a, b) => a.localeCompare(b));
  }, [computedShifts]);

  const monthOptions = useMemo(() => {
    const monthCounts = new Map<string, number>();

    computedShifts.forEach((shift) => {
      const monthKey = getMonthKey(shift.date);
      monthCounts.set(monthKey, (monthCounts.get(monthKey) ?? 0) + 1);
    });

    return Array.from(monthCounts.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([key, count]) => ({
        key,
        label: formatMonthLabel(key, locale),
        count,
      }));
  }, [computedShifts, locale]);

  const filteredShifts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    return computedShifts.filter((shift) => {
      const matchesApp = selectedApp === "all" || shift.appName === selectedApp;
      const matchesMonth =
        selectedMonth === "all" || getMonthKey(shift.date) === selectedMonth;
      const matchesSearch =
        !normalizedSearch ||
        shift.appName.toLowerCase().includes(normalizedSearch) ||
        shift.notes.toLowerCase().includes(normalizedSearch) ||
        shift.tags.some((tag) => tag.toLowerCase().includes(normalizedSearch));
      return matchesApp && matchesMonth && matchesSearch;
    });
  }, [computedShifts, searchTerm, selectedApp, selectedMonth]);

  const summary = getShiftTotals(filteredShifts);
  const hasActiveFilters =
    selectedApp !== "all" || selectedMonth !== "all" || searchTerm.trim() !== "";

  async function confirmDeleteShift() {
    if (!shiftToDelete || !user) return;

    setIsDeleting(true);
    setMessage("");

    try {
      const { error } = await deleteUserShift(shiftToDelete.id, user.id);

      if (error) {
        setMessage(error.message);
        return;
      }

      removeShift(shiftToDelete.id);
      setShiftToDelete(null);
      setMessage(isSpanish ? "Turno eliminado con éxito." : "Shift deleted successfully.");
    } finally {
      setIsDeleting(false);
    }
  }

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
                {isSpanish ? "Cargando tus turnos..." : "Loading your shifts..."}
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
        navActions={<WiwiAppNav language={language} disabled={isDeleting} />}
        mobileNavigation={<WiwiMobileTabs language={language} />}
      >
        <PageHero
          title={isSpanish ? "Historial de turnos" : "Shift history"}
          description={
            isSpanish
              ? "Filtra por mes o por app para encontrar un turno."
              : "Filter by month or app to find a shift."
          }
          actions={
            <>
              <Link
                href="/add-shift"
                className="desktop-action inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-500 px-6 py-3 text-sm font-semibold text-black transition hover:bg-sky-400"
              >
                <Plus className="h-4 w-4" />
                <span>{isSpanish ? "Agregar turno" : "Add shift"}</span>
              </Link>
              <Link
                href="/insights"
                className="desktop-action inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-950/80 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-sky-500/40 hover:text-white"
              >
                <BarChart3 className="h-4 w-4" />
                <span>{isSpanish ? "Ver análisis" : "View insights"}</span>
              </Link>
            </>
          }
        />

        {message && !shiftToDelete ? (
          <MessageBanner className="mt-6">{message}</MessageBanner>
        ) : null}

        <Panel className="records">
          <div>
            <div>
              <p className="mb-4 text-sm text-slate-400">
                {computedShifts.length === 0
                  ? isSpanish
                    ? "Agrega turnos para empezar a crear tu historial."
                    : "Add shifts to start building your history."
                  : isSpanish
                  ? `Mostrando ${filteredShifts.length} de ${computedShifts.length} turnos.`
                  : `Showing ${filteredShifts.length} of ${computedShifts.length} shifts.`}
              </p>
            </div>

            <div className="w-full">
              <div className="filters grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label
                    htmlFor="month"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    {isSpanish ? "Filtrar por mes" : "Filter by month"}
                  </label>
                  <div className="relative">
                    <select
                      id="month"
                      value={selectedMonth}
                      onChange={(event) => setSelectedMonth(event.target.value)}
                      className="block w-full appearance-none rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 pr-12 text-sm text-white outline-none transition focus:border-sky-500"
                    >
                      <option value="all">
                        {isSpanish ? "Todos los meses" : "All months"}
                      </option>
                      {monthOptions.map((month) => (
                        <option key={month.key} value={month.key}>
                          {month.label} ({month.count})
                        </option>
                      ))}
                    </select>
                    <Calendar className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="app"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    {isSpanish ? "Filtrar por app" : "Filter by app"}
                  </label>
                  <div className="relative">
                    <select
                      id="app"
                      value={selectedApp}
                      onChange={(event) => setSelectedApp(event.target.value)}
                      className="block w-full appearance-none rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 pr-12 text-sm text-white outline-none transition focus:border-sky-500"
                    >
                      <option value="all">
                        {isSpanish ? "Todas las apps" : "All apps"}
                      </option>
                      {appOptions.map((app) => (
                        <option key={app} value={app}>
                          {app}
                        </option>
                      ))}
                    </select>
                    <Filter className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  </div>
                </div>

                <div className="sm:col-span-2 lg:col-span-1">
                  <label
                    htmlFor="history-search"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    {isSpanish ? "Buscar turnos" : "Search shifts"}
                  </label>
                  <div className="relative">
                    <input
                      id="history-search"
                      type="search"
                      value={searchTerm}
                      onChange={(event) => setSearchTerm(event.target.value)}
                      placeholder={
                        isSpanish
                          ? "Busca una app, nota o etiqueta"
                          : "Search an app, note, or tag"
                      }
                      className="block w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-sky-500"
                    />
                    <Search className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  </div>
                </div>
              </div>

              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMonth("all");
                    setSelectedApp("all");
                    setSearchTerm("");
                  }}
                  className="mt-3 text-sm font-medium text-sky-300 transition hover:text-sky-200"
                >
                  {isSpanish ? "Limpiar filtros" : "Clear filters"}
                </button>
              ) : null}
            </div>
          </div>

          {filteredShifts.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-dashed border-slate-800 bg-slate-950/60 p-8 text-center">
              <p className="text-base text-slate-300">
                {hasActiveFilters
                  ? isSpanish
                    ? "No encontramos turnos para esos filtros."
                    : "No shifts match those filters."
                  : isSpanish
                  ? "Todavía no hay turnos. Agrega el primero para medir si valió la pena."
                  : "No shifts yet. Add your first one to measure whether it was worth it."}
              </p>
              <Link
                href="/add-shift"
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-sky-400"
              >
                <Plus className="h-4 w-4" />
                <span>{isSpanish ? "Agregar turno" : "Add shift"}</span>
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              <div className="history-totals" aria-live="polite">
                <span>
                  {isSpanish ? "Neto" : "Net"} <b>{formatMoney(summary.net)}</b>
                </span>
                <span>
                  {summary.totalHours.toFixed(1)} h · {summary.totalMiles.toFixed(1)} mi
                </span>
                <b>{formatMoney(summary.hourly)}/h</b>
              </div>
              {filteredShifts.map((shift) => (
                <div key={shift.id} className="record">
                  <div className="record-line">
                    <div>
                      <b>{shift.appName}</b>
                      <small>{formatDateLabel(shift.date, locale)}</small>
                    </div>
                    <div>
                      {formatMoney(shift.grossEarnings)}
                      <small>{isSpanish ? "Bruto" : "Gross"}</small>
                    </div>
                    <div>
                      {shift.milesDriven.toFixed(1)} mi
                      <small>{shift.hoursWorked.toFixed(1)} h</small>
                    </div>
                    <div>
                      <b>{formatMoney(shift.net)}</b>
                      <small>{isSpanish ? "Neto" : "Net"}</small>
                    </div>
                    <div className="text-sky-300">
                      <b>{formatMoney(shift.hourly)}/h</b>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/edit-shift?id=${encodeURIComponent(shift.id)}`}
                        className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-sky-500/40 hover:text-white"
                      >
                        <Pencil className="h-4 w-4" />
                        <span>{isSpanish ? "Editar" : "Edit"}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setMessage("");
                          setShiftToDelete({
                            id: shift.id,
                            appName: shift.appName,
                            date: shift.date,
                          });
                        }}
                        className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-rose-500/40 hover:text-white"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>{isSpanish ? "Eliminar" : "Delete"}</span>
                      </button>
                    </div>
                  </div>

                  {shift.costProfileNameSnapshot || shift.tags.length > 0 || shift.notes ? (
                    <div className="mt-4 border-t border-slate-800 pt-4">
                      <div className="flex flex-wrap items-center gap-2">
                        {shift.costProfileNameSnapshot ? (
                          <span className="rounded-full border border-sky-500/20 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-200">
                            {shift.costProfileNameSnapshot}
                          </span>
                        ) : null}
                        {shift.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300"
                          >
                            <Tags className="h-3 w-3 text-emerald-300" />
                            {tag}
                          </span>
                        ))}
                      </div>
                      {shift.notes ? (
                        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-400">
                          {shift.notes}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </Panel>

        {shiftToDelete ? (
          <dialog
            className="confirm"
            aria-labelledby="confirm-title"
            ref={(node) => {
              if (node && !node.open) node.showModal();
            }}
            onCancel={(e) => {
              e.preventDefault();
              if (!isDeleting) setShiftToDelete(null);
            }}
          >
            <div className="w-full max-w-md rounded-[28px] border border-slate-800 bg-slate-950 p-6 shadow-[0_24px_80px_rgba(2,6,23,0.65)]">
              <p className="text-sm uppercase tracking-[0.24em] text-rose-300">
                {isSpanish ? "¿Eliminar turno?" : "Delete shift?"}
              </p>
              <h3
                id="confirm-title"
                className="mt-3 text-2xl font-black tracking-tight text-white"
              >
                {isSpanish ? "¿Seguro?" : "Are you sure?"}
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                {isSpanish
                  ? "Esta acción no se puede deshacer."
                  : "This action cannot be undone."}
              </p>
              <div className="mt-5 rounded-3xl border border-slate-800 bg-slate-900/70 p-4">
                <p
                  className="truncate text-lg font-semibold text-white"
                  title={shiftToDelete.appName}
                >
                  {shiftToDelete.appName}
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  {formatDateLabel(shiftToDelete.date, locale)}
                </p>
              </div>
              {message && <MessageBanner>{message}</MessageBanner>}
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => !isDeleting && setShiftToDelete(null)}
                  disabled={isDeleting}
                  className="flex-1 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-sky-500/40 hover:text-white disabled:opacity-60"
                >
                  {isSpanish ? "Cancelar" : "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteShift}
                  disabled={isDeleting}
                  className="flex-1 rounded-2xl bg-rose-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-400 disabled:opacity-60"
                >
                  {isDeleting
                    ? isSpanish
                      ? "Eliminando..."
                      : "Deleting..."
                    : isSpanish
                    ? "Eliminar"
                    : "Delete"}
                </button>
              </div>
            </div>
          </dialog>
        ) : null}
      </WiwiShell>
    </AuthGuard>
  );
}

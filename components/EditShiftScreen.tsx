"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Car,
  Clock3,
  DollarSign,
  Fuel,
  Receipt,
  Route,
  Settings2,
  Check,
  StickyNote,
  Tags,
} from "lucide-react";
import { WiwiShell } from "./WiwiShell";
import {
  InputLabel,
  MessageBanner,
  PageHero,
  Panel,
} from "./WiwiSurface";
import { WiwiAppNav, WiwiMobileTabs } from "./WiwiAppNav";
import { useLanguage } from "./LanguageProvider";
import { useShifts } from "./ShiftProvider";
import { useSettings } from "./SettingsProvider";
import { AuthGuard } from "./AuthGuard";
import { useAuth } from "./AuthProvider";
import { usePlan } from "./PlanProvider";
import { useCostProfiles } from "./CostProfileProvider";
import { getUserShift, updateUserShift } from "../lib/data/shifts";
import {
  getNonNegativeNumber,
  getPositiveNumber,
  isNonNegativeDecimalInput,
} from "../lib/shiftForm";
import { formatMoney } from "../lib/ui";
import { mapShiftRow, type ShiftRow } from "../lib/shiftRecord";

const APP_OPTIONS = [
  "DoorDash",
  "Uber Eats",
  "Uber",
  "Lyft",
  "Instacart",
  "Grubhub",
  "Spark",
  "Amazon Flex",
  "Shipt",
  "Roadie",
  "Other",
];

export function EditShiftScreen({ shiftId }: { shiftId?: string }) {
  const { language, setLanguage } = useLanguage();
  const { updateShift } = useShifts();
  const { settings } = useSettings();
  const { user } = useAuth();
  const { isPro } = usePlan();
  const { costProfiles } = useCostProfiles();
  const router = useRouter();
  const isSpanish = language === "es";

  const [date, setDate] = useState("");
  const [appName, setAppName] = useState("");
  const [grossEarnings, setGrossEarnings] = useState("");
  const [hoursWorked, setHoursWorked] = useState("");
  const [milesDriven, setMilesDriven] = useState("");
  const [otherExpenses, setOtherExpenses] = useState("");
  const [taxRateSnapshot, setTaxRateSnapshot] = useState<number | null>(null);
  const [mpgSnapshot, setMpgSnapshot] = useState<number | null>(null);
  const [gasPriceSnapshot, setGasPriceSnapshot] = useState<number | null>(null);
  const [selectedProfileId, setSelectedProfileId] = useState("");
  const [profileNameSnapshot, setProfileNameSnapshot] = useState<string | null>(null);
  const [hasChangedProfile, setHasChangedProfile] = useState(false);
  const [notes, setNotes] = useState("");
  const [tags, setTags] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isMissing, setIsMissing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isActive = true;

    async function loadShift() {
      if (!shiftId) {
        if (!isActive) return;
        setIsMissing(true);
        setIsLoading(false);
        return;
      }

      if (!user) return;

      setIsLoading(true);
      setMessage("");

      const { data, error } = await getUserShift(shiftId, user.id);

      if (!isActive) return;

      if (error || !data) {
        setIsMissing(true);
        setMessage(
          error?.message ||
            (isSpanish
              ? "No pudimos encontrar ese turno."
              : "We could not find that shift.")
        );
        setIsLoading(false);
        return;
      }

      setDate(data.shift_date);
      setAppName(data.app_name);
      setGrossEarnings(String(Number(data.gross_earnings)));
      setHoursWorked(String(Number(data.hours_worked)));
      setMilesDriven(String(Number(data.miles_driven)));
      const mappedShift = mapShiftRow(data as ShiftRow);
      setOtherExpenses(String(mappedShift.otherExpenses));
      setTaxRateSnapshot(mappedShift.taxRateSnapshot);
      setMpgSnapshot(mappedShift.mpgSnapshot);
      setGasPriceSnapshot(mappedShift.gasPriceSnapshot);
      setSelectedProfileId(mappedShift.costProfileId ?? "");
      setProfileNameSnapshot(mappedShift.costProfileNameSnapshot);
      setHasChangedProfile(false);
      setNotes(mappedShift.notes);
      setTags(mappedShift.tags.join(", "));
      setIsMissing(false);
      setIsLoading(false);
    }

    void loadShift();

    return () => {
      isActive = false;
    };
  }, [isSpanish, shiftId, user]);

  const selectedProfile =
    isPro && hasChangedProfile
      ? costProfiles.find((profile) => profile.id === selectedProfileId) ?? null
      : null;
  const grossAmount = Number(grossEarnings) || 0;
  const hoursAmount = Number(hoursWorked) || 0;
  const milesAmount = Number(milesDriven) || 0;
  const otherExpensesAmount = Number(otherExpenses) || 0;
  const calculationMpg = selectedProfile?.mpg ?? (hasChangedProfile ? settings.mpg : mpgSnapshot ?? settings.mpg);
  const calculationGasPrice = selectedProfile?.gasPrice ?? (hasChangedProfile ? settings.gasPrice : gasPriceSnapshot ?? settings.gasPrice);
  const calculationTaxRate = selectedProfile?.taxRate ?? (hasChangedProfile ? settings.taxRate : taxRateSnapshot ?? settings.taxRate);
  const displayedProfileName = hasChangedProfile
    ? selectedProfile?.name ?? null
    : profileNameSnapshot;
  const fuelCost =
    calculationMpg > 0
      ? (milesAmount / calculationMpg) * calculationGasPrice
      : 0;
  const taxSetAside = grossAmount * calculationTaxRate;
  const netEarnings =
    grossAmount - fuelCost - taxSetAside - otherExpensesAmount;
  const realHourlyRate = hoursAmount > 0 ? netEarnings / hoursAmount : 0;

  function updateDecimalValue(
    value: string,
    setter: (nextValue: string) => void
  ) {
    if (isNonNegativeDecimalInput(value)) {
      setter(value);
    }
  }

  async function handleSave() {
    setMessage("");

    if (!shiftId || !user || isMissing) {
      setMessage(
        isSpanish
          ? "No pudimos encontrar ese turno."
          : "We could not find that shift."
      );
      return;
    }

    const grossValue = getNonNegativeNumber(grossEarnings);
    const hoursValue = getPositiveNumber(hoursWorked);
    const milesValue = getNonNegativeNumber(milesDriven);
    const otherExpensesValue = getNonNegativeNumber(otherExpenses);

    if (
      !date ||
      !appName ||
      grossValue === null ||
      hoursValue === null ||
      milesValue === null ||
      otherExpensesValue === null
    ) {
      setMessage(
        isSpanish
          ? "Usa valores validos: ganancias, millas y gastos no pueden ser negativos, y las horas deben ser mayores que cero."
          : "Use valid values: earnings, miles, and expenses cannot be negative, and hours must be greater than zero."
      );
      return;
    }

    setIsSaving(true);

    try {
      const { data, error } = await updateUserShift(shiftId, user.id, {
        shift_date: date,
        app_name: appName,
        gross_earnings: grossValue,
        hours_worked: hoursValue,
        miles_driven: milesValue,
        other_expenses: otherExpensesValue,
        tax_rate_snapshot: calculationTaxRate,
        mpg_snapshot: calculationMpg,
        gas_price_snapshot: calculationGasPrice,
        cost_profile_id: hasChangedProfile
          ? selectedProfile?.id ?? null
          : selectedProfileId || null,
        cost_profile_name_snapshot: hasChangedProfile
          ? selectedProfile?.name ?? null
          : profileNameSnapshot,
        notes: isPro ? notes.trim() : notes,
        tags: isPro
          ? Array.from(
              new Set(
                tags
                  .split(",")
                  .map((tag) => tag.trim())
                  .filter(Boolean)
              )
            ).slice(0, 10)
          : tags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean),
      });

      if (error || !data) {
        setMessage(error?.message || "Could not update shift.");
        return;
      }

      updateShift(mapShiftRow(data as ShiftRow));

      router.push("/dashboard");
    } finally {
      setIsSaving(false);
    }
  }


  return (
    <AuthGuard>
      <WiwiShell
        language={language}
        setLanguage={setLanguage}
        languageDisabled={isSaving}
        showLanguageControls={false}
        navActions={<WiwiAppNav language={language} disabled={isSaving} />}
        mobileNavigation={<WiwiMobileTabs language={language} />}
      >
        <PageHero
          title={isSpanish ? "Editar turno" : "Edit shift"}
          description={isSpanish ? "Revisa el pago neto antes de guardar." : "Check your take-home pay before saving."}
          actions={
            <>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-950/80 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-sky-500/40 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{isSpanish ? "Volver al panel" : "Back to dashboard"}</span>
              </Link>

              <Link
                href="/settings"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-950/80 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-sky-500/40 hover:text-white"
              >
                <Settings2 className="h-4 w-4" />
                <span>{isSpanish ? "Editar ajustes" : "Edit settings"}</span>
              </Link>
            </>
          }
        />

        {message ? <MessageBanner className="mt-6">{message}</MessageBanner> : null}

        {isLoading ? (
          <Panel className="mt-8">
            <div className="flex items-center gap-3">
              <div className="h-3 w-3 animate-pulse rounded-full bg-sky-400" />
              <p className="text-sm text-slate-300">
                {isSpanish ? "Cargando turno..." : "Loading shift..."}
              </p>
            </div>
          </Panel>
        ) : isMissing ? (
          <Panel className="mt-8">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">
              {isSpanish ? "Turno no encontrado" : "Shift not found"}
            </p>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-white">
              {isSpanish
                ? "No pudimos encontrar ese turno."
                : "We could not find that shift."}
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
              {isSpanish
                ? "Puede que haya sido eliminado o que el enlace ya no sea válido. Regresa al panel para revisar tus turnos."
                : "It may have been deleted, or the link may no longer be valid. Head back to the dashboard to review your shifts."}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-2xl bg-sky-500 px-5 py-3 text-sm font-semibold text-black shadow-lg shadow-sky-500/20 transition hover:bg-sky-400"
              >
                {isSpanish ? "Volver al panel" : "Back to dashboard"}
              </Link>
              <Link
                href="/add-shift"
                className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-950 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-sky-500/40 hover:text-white"
              >
                {isSpanish ? "Agregar nuevo turno" : "Add a new shift"}
              </Link>
            </div>
          </Panel>
        ) : (
          <div className="entry">
            <Panel className="entry-sheet">

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="min-w-0 space-y-2">
                  <InputLabel
                    htmlFor="shift-date"
                    icon={<Calendar className="h-4 w-4 text-slate-400" />}
                  >
                    {isSpanish ? "Fecha" : "Date"}
                  </InputLabel>
                  <input
                    id="shift-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    disabled={isSaving}
                    className="block h-[50px] w-full max-w-full min-w-0 appearance-none rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-left text-white outline-none transition [color-scheme:dark] focus:border-sky-500 disabled:opacity-60 [&::-webkit-date-and-time-value]:m-0 [&::-webkit-date-and-time-value]:min-w-0 [&::-webkit-date-and-time-value]:text-left"
                  />
                </div>

                <div className="min-w-0 space-y-2">
                  <InputLabel
                    htmlFor="shift-app"
                    icon={<Route className="h-4 w-4 text-slate-400" />}
                  >
                    {isSpanish ? "App usada" : "App used"}
                  </InputLabel>
                  <select
                    id="shift-app"
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                    disabled={isSaving}
                    className="block w-full min-w-0 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-sky-500 disabled:opacity-60"
                  >
                    <option value="">
                      {isSpanish ? "Selecciona una app" : "Select an app"}
                    </option>
                    {APP_OPTIONS.map((app) => (
                      <option key={app} value={app}>
                        {app}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {isPro && costProfiles.length > 0 ? (
                <div className="mt-6 min-w-0 space-y-2">
                  <InputLabel
                    htmlFor="shift-cost-profile"
                    icon={<Car className="h-4 w-4 text-slate-400" />}
                  >
                    {isSpanish ? "Perfil de costos" : "Cost profile"}
                  </InputLabel>
                  <select
                    id="shift-cost-profile"
                    value={selectedProfileId}
                    onChange={(event) => {
                      setSelectedProfileId(event.target.value);
                      setHasChangedProfile(true);
                    }}
                    disabled={isSaving}
                    className="block w-full min-w-0 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-sky-500 disabled:opacity-60"
                  >
                    <option value="">
                      {isSpanish ? "Usar ajustes principales" : "Use main settings"}
                    </option>
                    {costProfiles.map((profile) => (
                      <option key={profile.id} value={profile.id}>
                        {profile.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="min-w-0 space-y-2">
                  <InputLabel
                    htmlFor="shift-gross-earnings"
                    icon={<DollarSign className="h-4 w-4 text-slate-400" />}
                  >
                    {isSpanish ? "Ganancias brutas" : "Gross earnings"}
                  </InputLabel>
                  <input
                    id="shift-gross-earnings"
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    value={grossEarnings}
                    onChange={(e) => updateDecimalValue(e.target.value, setGrossEarnings)}
                    disabled={isSaving}
                    placeholder="125.50"
                    className="block w-full min-w-0 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500 disabled:opacity-60"
                  />
                </div>

                <div className="min-w-0 space-y-2">
                  <InputLabel
                    htmlFor="shift-hours-worked"
                    icon={<Clock3 className="h-4 w-4 text-slate-400" />}
                  >
                    {isSpanish ? "Horas trabajadas" : "Hours worked"}
                  </InputLabel>
                  <input
                    id="shift-hours-worked"
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0.1"
                    value={hoursWorked}
                    onChange={(e) => updateDecimalValue(e.target.value, setHoursWorked)}
                    disabled={isSaving}
                    placeholder="4.5"
                    className="block w-full min-w-0 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500 disabled:opacity-60"
                  />
                  <p className="text-xs leading-5 text-slate-500">
                    {isSpanish
                      ? "Usa decimales para minutos, como 0.5 para 30 minutos."
                      : "Use decimals for minutes, like 0.5 for 30 minutes."}
                  </p>
                </div>

                <div className="min-w-0 space-y-2">
                  <InputLabel
                    htmlFor="shift-miles-driven"
                    icon={<Fuel className="h-4 w-4 text-slate-400" />}
                  >
                    {isSpanish ? "Millas recorridas" : "Miles driven"}
                  </InputLabel>
                  <input
                    id="shift-miles-driven"
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    value={milesDriven}
                    onChange={(e) => updateDecimalValue(e.target.value, setMilesDriven)}
                    disabled={isSaving}
                    placeholder="42"
                    className="block w-full min-w-0 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500 disabled:opacity-60"
                  />
                </div>

                <div className="min-w-0 space-y-2">
                  <InputLabel
                    htmlFor="shift-other-expenses"
                    icon={<Receipt className="h-4 w-4 text-slate-400" />}
                  >
                    {isSpanish ? "Otros gastos" : "Other expenses"}
                  </InputLabel>
                  <input
                    id="shift-other-expenses"
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    value={otherExpenses}
                    onChange={(e) =>
                      updateDecimalValue(e.target.value, setOtherExpenses)
                    }
                    disabled={isSaving}
                    placeholder="0.00"
                    className="block w-full min-w-0 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500 disabled:opacity-60"
                  />
                  <p className="text-xs leading-5 text-slate-500">
                    {isSpanish
                      ? "Incluye peajes, estacionamiento u otros costos de este turno."
                      : "Include tolls, parking, or other costs from this shift."}
                  </p>
                </div>
              </div>

              {isPro ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="min-w-0 space-y-2">
                    <InputLabel
                      htmlFor="shift-notes"
                      icon={<StickyNote className="h-4 w-4 text-slate-400" />}
                    >
                      {isSpanish ? "Notas Pro" : "Pro notes"}
                    </InputLabel>
                    <textarea
                      id="shift-notes"
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      maxLength={1000}
                      rows={3}
                      disabled={isSaving}
                      placeholder={
                        isSpanish
                          ? "Zona, clima, demanda o algo que quieras recordar."
                          : "Area, weather, demand, or anything worth remembering."
                      }
                      className="block w-full resize-y rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-sky-500 disabled:opacity-60"
                    />
                  </div>
                  <div className="min-w-0 space-y-2">
                    <InputLabel
                      htmlFor="shift-tags"
                      icon={<Tags className="h-4 w-4 text-slate-400" />}
                    >
                      {isSpanish ? "Etiquetas Pro" : "Pro tags"}
                    </InputLabel>
                    <input
                      id="shift-tags"
                      value={tags}
                      onChange={(event) => setTags(event.target.value)}
                      maxLength={500}
                      disabled={isSaving}
                      placeholder={isSpanish ? "lluvia, noche, aeropuerto" : "rain, night, airport"}
                      className="block w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-sky-500 disabled:opacity-60"
                    />
                    <p className="text-xs leading-5 text-slate-500">
                      {isSpanish
                        ? "Separa hasta diez etiquetas con comas."
                        : "Separate up to ten tags with commas."}
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="slip">
                <div aria-live="polite">
                  <span className="stamp">{isSpanish ? "Pago neto por hora" : "Real hourly pay"}</span>
                  <strong>{hoursAmount > 0 && grossEarnings !== "" ? formatMoney(realHourlyRate) : "—"}{hoursAmount > 0 && grossEarnings !== "" && <small>/h</small>}</strong>
                </div>
                <dl>
                  {([
                    [isSpanish ? "Bruto" : "Gross pay",grossAmount],
                    [isSpanish ? "Gasolina" : "Fuel",-fuelCost],
                    [isSpanish ? "Reserva fiscal" : "Tax set-aside",-taxSetAside],
                    [isSpanish ? "Otros gastos" : "Other expenses",-otherExpensesAmount],
                    [isSpanish ? "Neto estimado" : "Estimated net",netEarnings],
                  ] as const).map(([label,amount])=><div key={label}><dt>{label}</dt><dd>{formatMoney(amount)}</dd></div>)}
                </dl>
                <details>
                  <summary>{isSpanish ? "Cómo se calcula" : "How this is calculated"}</summary>
                  <p>{displayedProfileName ? displayedProfileName + " · " : ""}{calculationMpg} mpg · {formatMoney(calculationGasPrice)}/gal</p>
                  <p>{isSpanish ? "Reserva sobre el bruto" : "Set aside from gross"} · {Number((calculationTaxRate * 100).toFixed(2))}%</p>
                </details>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-sky-500 px-5 py-3 text-sm font-semibold text-black shadow-lg shadow-sky-500/20 transition hover:bg-sky-400 disabled:opacity-60"
                >
                  <Check className="h-4 w-4" />
                  <span>
                    {isSaving
                      ? isSpanish
                        ? "Guardando..."
                        : "Saving..."
                      : isSpanish
                        ? "Guardar cambios"
                        : "Save changes"}
                  </span>
                </button>

                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-950 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-sky-500/40 hover:text-white"
                >
                  {isSpanish ? "Cancelar" : "Cancel"}
                </Link>
              </div>
            </Panel>

            </div>
        )}
      </WiwiShell>
    </AuthGuard>
  );
}

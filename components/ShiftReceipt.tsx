import { formatMoney } from "../lib/ui";

type Props = {
  isSpanish: boolean;
  rate: number | null;
  grossAmount: number;
  fuelCost: number;
  taxSetAside: number;
  otherExpensesAmount: number;
  netEarnings: number;
  profileName?: string | null;
  mpg: number;
  gasPrice: number;
  taxRate: number;
};

export function ShiftReceipt({
  isSpanish,
  rate,
  grossAmount,
  fuelCost,
  taxSetAside,
  otherExpensesAmount,
  netEarnings,
  profileName,
  mpg,
  gasPrice,
  taxRate,
}: Props) {
  return (
    <div className="slip">
      <div aria-live="polite">
        <span className="stamp">
          {isSpanish ? "Pago neto por hora" : "Real hourly pay"}
        </span>
        <strong>
          {rate === null ? (
            "—"
          ) : (
            <>
              {formatMoney(rate)}
              <small>/h</small>
            </>
          )}
        </strong>
      </div>
      <dl>
        {(
          [
            [isSpanish ? "Bruto" : "Gross pay", grossAmount],
            [isSpanish ? "Gasolina" : "Fuel", -fuelCost],
            [isSpanish ? "Reserva fiscal" : "Tax set-aside", -taxSetAside],
            [isSpanish ? "Otros gastos" : "Other expenses", -otherExpensesAmount],
            [isSpanish ? "Neto estimado" : "Estimated net", netEarnings],
          ] as const
        ).map(([label, amount]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{formatMoney(amount)}</dd>
          </div>
        ))}
      </dl>
      <details>
        <summary>{isSpanish ? "Cómo se calcula" : "How this is calculated"}</summary>
        <p>
          {profileName ? profileName + " · " : ""}
          {mpg} mpg · {formatMoney(gasPrice)}/gal
        </p>
        <p>
          {isSpanish ? "Reserva sobre el bruto" : "Set aside from gross"} ·{" "}
          {Number((taxRate * 100).toFixed(2))}%
        </p>
      </details>
    </div>
  );
}

"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "../components/LanguageProvider";
import { WiwiMark } from "../components/WiwiMark";
import { formatMoney } from "../lib/ui";
import { computeShiftMetrics } from "../lib/shiftMetrics";

export default function HomePage() {
  const { language, setLanguage } = useLanguage();
  const es = language === "es";
  const [pay, setPay] = useState(140);
  const [hours, setHours] = useState(5);
  const [miles, setMiles] = useState(60);
  const [shift] = computeShiftMetrics([{
    grossEarnings: pay, hoursWorked: hours, milesDriven: miles, otherExpenses: 0,
    id: "demo", date: "", appName: "", notes: "", tags: [], taxRateSnapshot: null,
    mpgSnapshot: null, gasPriceSnapshot: null, costProfileId: null, costProfileNameSnapshot: null,
  }], { mpg: 25, gasPrice: 3.5, taxRate: 0.15, weeklyGoal: 0 });

  return (
    <main className="street">
      <header>
        <WiwiMark className="street-mark" />
        <nav>
          <button onClick={() => setLanguage(es ? "en" : "es")}>{es ? "English" : "Español"}</button>
          <Link href="/login">{es ? "Entrar" : "Sign in"} ↗</Link>
        </nav>
      </header>
      <div className="street-grid">
        <div>
          <p className="stamp">{es ? "WIWI / Para conductores" : "WIWI / For gig drivers"}</p>
          <h1>{es ? "¿Cuánto" : "What did"}<br/>{es ? "te quedó" : "you really"}<br/><em>{es ? "por hora?" : "make?"}</em></h1>
          <p className="lead">{es ? "Descuenta la gasolina, los gastos y la reserva para impuestos. Compara lo que ganas por hora en cada app." : "See your hourly pay after gas, expenses and tax set-asides. Compare shifts across delivery and rideshare apps."}</p>
          <Link href="/signup" className="go">{es ? "Crear cuenta" : "Start tracking"} <ArrowUpRight /></Link>
        </div>
        <section className="ticket">
          <div className="row stamp"><span>{es ? "Turno de ejemplo" : "Try a sample shift"}</span><span>WI / 01</span></div>
          <div className="fare" aria-live="polite">{formatMoney(shift.hourly)}<small>{es ? "/hora" : "/hr"}</small></div>
          <div className="row"><b>{es ? "Neto estimado" : "Estimated take-home"}</b><b>{formatMoney(shift.net)}</b></div>
          <hr/>
          {([
            [es ? "Pago bruto" : "Gross pay", pay, setPay, 0, 400, 5, formatMoney(pay)],
            [es ? "Tiempo" : "Time", hours, setHours, 0.5, 14, 0.5, hours + " h"],
            [es ? "Distancia" : "Distance", miles, setMiles, 0, 300, 5, miles + " mi"],
          ] as const).map(([name,value,set,min,max,step,display]) => (
            <label key={name}><span className="row">{name}<b>{display}</b></span>
              <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={display} onChange={e => set(+e.target.value)} />
            </label>
          ))}
          <hr/>
          <div className="row">{es ? "Gasolina" : "Gas"} · 25 mpg · $3.50/gal <b>{formatMoney(shift.fuelCost)}</b></div>
          <div className="row">{es ? "Reserva fiscal" : "Tax set-aside"} · 15% <b>{formatMoney(shift.taxAmount)}</b></div>
          <div className="barcode" aria-hidden="true" />
        </section>
      </div>
      <footer>
        <Link href="/dashboard">{es ? "Panel" : "Dashboard"}</Link>
        <Link href="/support">{es ? "Ayuda" : "Support"}</Link>
        <Link href="/privacy">{es ? "Privacidad" : "Privacy"}</Link>
        <Link href="/terms">{es ? "Términos" : "Terms"}</Link>
      </footer>
    </main>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowLeft, X, Check } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { getTutorialCopy, type TutorialStepId } from "../lib/tutorial";
import { NightDrive } from "./NightDrive";
import { WiwiMark } from "./WiwiMark";

function StepPreview({ stepId, es }: { stepId: TutorialStepId; es: boolean }) {
  const examples = {
    home: [
      [es ? "Neto semanal" : "Weekly net", "$366.00"],
      [es ? "Por hora" : "Hourly", "$24.40"],
      [es ? "Meta" : "Goal", "$600.00"],
    ],
    add: [
      [es ? "Pago bruto" : "Gross pay", "$140.00"],
      [es ? "Tiempo" : "Hours", "5 h"],
      [es ? "Distancia" : "Distance", "60 mi"],
      [es ? "Gastos" : "Expenses", "$0.00"],
    ],
    history: [
      ["Uber Eats", "$110.60"],
      ["Lyft", "$89.90"],
      ["DoorDash", "$82.00"],
    ],
    insights: [
      ["Lyft", "$24.53/h"],
      ["Uber Eats", "$22.12/h"],
      ["DoorDash", "$20.50/h"],
    ],
    settings: [
      [es ? "Reserva fiscal" : "Tax set-aside", "15%"],
      [es ? "Vehículo" : "Vehicle", "25 mpg"],
      [es ? "Gasolina" : "Fuel", "$3.50/gal"],
      [es ? "Meta semanal" : "Weekly goal", "$600.00"],
    ],
    pro: [
      [es ? "Perfiles de gastos" : "Cost profiles", "✓"],
      [es ? "Informes" : "Reports", "PDF"],
      [es ? "Etiquetas" : "Tags", "✓"],
    ],
  };
  if (stepId === "welcome" || stepId === "ready") return <NightDrive />;
  return (
    <div className="lesson-sample">
      <p className="stamp">{es ? "Ejemplo" : "Example"}</p>
      {examples[stepId].map(([label, value]) => (
        <p key={label}>
          {label}
          <b>{value}</b>
        </p>
      ))}
      {stepId === "home" && (
        <progress aria-label={es ? "Meta" : "Goal"} value={366} max={600} />
      )}
    </div>
  );
}

export function WiwiTutorial({ onClose }: { onClose: () => void }) {
  const { language, setLanguage } = useLanguage();
  const copy = getTutorialCopy(language);
  const [index, setIndex] = useState(0);
  const step = copy.steps[index];
  const last = index === copy.steps.length - 1;
  const dialog = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    return () => {
      element.close();
      document.body.style.overflow = overflow;
    };
  }, []);
  useEffect(() => {
    content.current?.scrollTo({ top: 0 });
  }, [index, language]);
  const back = () => setIndex((i) => Math.max(0, i - 1));
  const next = () =>
    last ? onClose() : setIndex((i) => Math.min(i + 1, copy.steps.length - 1));
  return (
    <dialog
      ref={dialog}
      className="lesson wiwi-tutorial-panel"
      aria-labelledby="lesson-heading"
      onCancel={onClose}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") next();
        if (event.key === "ArrowLeft") back();
      }}
    >
      <header>
        <WiwiMark className="street-mark" />
        <div>
          {(["en", "es"] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              aria-pressed={language === lang}
            >
              {lang.toUpperCase()}
            </button>
          ))}
        </div>
        <button aria-label={copy.close} onClick={onClose}>
          <X size={20} />
        </button>
      </header>
      <progress
        max={copy.steps.length}
        value={index + 1}
        aria-label={copy.stepLabel(index + 1, copy.steps.length)}
      />
      <div ref={content} className="lesson-body" aria-live="polite">
        <div key={step.id} className="wiwi-tutorial-step">
          <p className="stamp">
            {copy.stepLabel(index + 1, copy.steps.length)} · {step.eyebrow}
          </p>
          <h2 id="lesson-heading">{step.title}</h2>
          <p>{step.description}</p>
          <ul>
            {step.bullets.map((bullet) => (
              <li key={bullet}>
                <Check size={16} />
                {bullet}
              </li>
            ))}
          </ul>
        </div>
        <StepPreview stepId={step.id} es={language === "es"} />
      </div>
      <footer>
        <button onClick={onClose}>{copy.skip}</button>
        {index > 0 && (
          <button aria-label={copy.back} onClick={back}>
            <ArrowLeft size={18} />
            <span>{copy.back}</span>
          </button>
        )}
        <button className="go" onClick={next}>
          {last ? copy.finish : copy.next}
          <ArrowRight size={18} />
        </button>
      </footer>
    </dialog>
  );
}

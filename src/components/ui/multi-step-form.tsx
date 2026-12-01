// MOTORPOINT implementation of the Multi Step Form interaction pattern shown at:
// https://21st.dev/@infiniterraetincelle/components/multi-step-form
// Written from the public demo; the upstream source was unavailable.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import type { ReactNode } from "react";

export function MultiStepProgress({
  step,
  labels,
  onStep,
}: {
  step: number;
  labels: string[];
  onStep: (index: number) => void;
}) {
  const reduced = useReducedMotion();
  const progress = (step / (labels.length - 1)) * 100;
  return (
    <div className="multi-step-progress">
      <div className="multi-step-status">
        <span>
          Шаг {step + 1} из {labels.length}
        </span>
        <span>{labels[step]}</span>
      </div>
      <div
        className="multi-step-track"
        role="progressbar"
        aria-label="Прогресс записи"
        aria-valuemin={1}
        aria-valuemax={labels.length}
        aria-valuenow={step + 1}
        aria-valuetext={`Шаг ${step + 1}: ${labels[step]}`}
      >
        <motion.div
          initial={false}
          animate={{ width: `${progress}%` }}
          transition={{
            duration: reduced ? 0 : 0.35,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      </div>
      <ol className="multi-step-markers">
        {labels.map((label, i) => (
          <li
            key={label}
            className={i === step ? "current" : i < step ? "complete" : ""}
          >
            <button
              type="button"
              aria-current={i === step ? "step" : undefined}
              onClick={() => onStep(i)}
            >
              <span className="multi-step-number" aria-hidden="true">
                {i < step ? <Check size={16} /> : i + 1}
              </span>
              <span>{label}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function MultiStepPanel({
  step,
  direction,
  children,
}: {
  step: number;
  direction: number;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false} custom={direction}>
      <motion.div
        key={step}
        custom={direction}
        className="booking-content multi-step-panel"
        variants={{
          enter: (d: number) => ({ opacity: 0, x: reduced ? 0 : d * 20 }),
          active: { opacity: 1, x: 0 },
          leave: (d: number) => ({ opacity: 0, x: reduced ? 0 : -d * 20 }),
        }}
        initial="enter"
        animate="active"
        exit="leave"
        transition={{ duration: reduced ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

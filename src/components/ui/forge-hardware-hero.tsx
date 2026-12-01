// Adapted from Hardware Hero by Clevision (MIT). Workbench and kit UI omitted.
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  ShieldCheck,
  Clock3,
} from "lucide-react";
import "./forge-hardware-hero.css";

const EASE = [0.22, 1, 0.36, 1] as const;
function ForgeWordmark() {
  const [visible, setVisible] = useState(false);
  const [flight, setFlight] = useState<{
    x: number;
    y: number;
    scale: number;
  } | null>(null);
  const word = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (
      !matchMedia(
        "(min-width: 1025px) and (prefers-reduced-motion: no-preference)",
      ).matches
    )
      return;
    try {
      if (sessionStorage.getItem("motorpoint-forge-seen")) return;
    } catch {
      /* Storage is optional. */
    }
    setVisible(true);
    const fly = window.setTimeout(() => {
      const from = word.current?.getBoundingClientRect();
      const to = document
        .querySelector(".site-header .logo")
        ?.getBoundingClientRect();
      if (from && to)
        setFlight({
          x: to.left - from.left,
          y: to.top - from.top,
          scale: to.width / from.width,
        });
    }, 1150);
    const skip = () => {
      setVisible(false);
      try {
        sessionStorage.setItem("motorpoint-forge-seen", "1");
      } catch {
        /* Storage is optional. */
      }
    };
    const finish = window.setTimeout(skip, 2050);
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("pointerdown", skip, { once: true });
    return () => {
      clearTimeout(fly);
      clearTimeout(finish);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, []);
  if (!visible) return null;
  return (
    <motion.div
      className="forge-splash"
      aria-hidden="true"
      animate={{ backgroundColor: flight ? "#12141700" : "#121417" }}
      transition={{ duration: 0.65 }}
    >
      <motion.div
        ref={word}
        className="forge-wordmark"
        animate={flight ?? { x: 0, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.7, 0, 0.2, 1] }}
      >
        {Array.from("MOTORPOINT").map((letter, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: -30, scaleY: 1.2 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            transition={{ delay: i * 0.065, duration: 0.22, ease: EASE }}
          >
            {letter}
          </motion.span>
        ))}
        <motion.span
          className="forge-ember"
          initial={{ opacity: 0, scale: 2 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.65, duration: 0.3 }}
        ></motion.span>
      </motion.div>
    </motion.div>
  );
}

export default function ForgeHardwareHero({
  onBooking,
  onCalculate,
}: {
  onBooking: () => void;
  onCalculate: () => void;
}) {
  const reduced = useReducedMotion();
  const lines = ["Обслуживание", "с понятной", "стоимостью."];
  return (
    <>
      <ForgeWordmark />
      <div className="hero-stage forge-stage">
        <section id="hero" className="hero forge-hero">
          <picture>
            <source
              media="(max-width: 600px)"
              srcSet="/images/hero-mobile.webp"
            />
            <img
              className="hero-image"
              src="/images/hero.webp"
              alt="Автомобиль в мастерской MOTORPOINT"
              width="1920"
              height="1280"
              fetchPriority="high"
            />
          </picture>
          <div className="forge-scene-shade" aria-hidden="true" />
          <div className="forge-hero-content">
            <p className="forge-eyebrow">
              <span aria-hidden="true" />
              Автосервис полного цикла
            </p>
            <h1 aria-label={lines.join(" ")}>
              {lines.map((line, index) => (
                <span className="forge-line-mask" key={line} aria-hidden="true">
                  <motion.span
                    className={
                      index === 2 ? "forge-line forge-accent" : "forge-line"
                    }
                    initial={reduced ? false : { y: "108%" }}
                    animate={{ y: 0 }}
                    transition={{
                      delay: 0.12 + index * 0.12,
                      duration: 0.8,
                      ease: EASE,
                    }}
                  >
                    {Array.from(line).map((letter, i) => (
                      <span className="forge-letter" key={i}>
                        {letter === " " ? "\u00a0" : letter}
                      </span>
                    ))}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.7, ease: EASE }}
            >
              <p className="forge-description">
                Выберите автомобиль и работы. Рассчитайте стоимость и подберите
                время визита.
              </p>
              <div className="forge-actions">
                <a
                  className="button primary forge-sheen"
                  href="#calculator"
                  onClick={(event) => { event.preventDefault(); onCalculate(); }}
                >
                  Рассчитать стоимость
                  <ArrowRight size={18} aria-hidden="true" />
                </a>
                <button className="button secondary" onClick={onBooking}>
                  Записаться в сервис
                </button>
              </div>
              <ul className="forge-trust">
                <li>
                  <Check size={16} aria-hidden="true" />
                  Смета до начала работ
                </li>
                <li>
                  <ShieldCheck size={16} aria-hidden="true" />
                  Только согласованные работы
                </li>
                <li>
                  <Clock3 size={16} aria-hidden="true" />
                  Расчёт без регистрации
                </li>
              </ul>
            </motion.div>
          </div>
          <div className="forge-bottom">
            <span>Диагностика. Обслуживание. Ремонт.</span>
            <a href="#services">
              Узнать больше
              <ArrowDown size={18} aria-hidden="true" />
            </a>
          </div>
        </section>
      </div>
    </>
  );
}

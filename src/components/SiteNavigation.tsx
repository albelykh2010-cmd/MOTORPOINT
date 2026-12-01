import { useEffect, useState } from "react";
import { UserRound, Menu, X } from "lucide-react";
import ScrollSectionLabel from "./ScrollSectionLabel";
const links = [
  ["Услуги", "services"],
  ["Мастерская", "about"],
  ["Команда", "team"],
  ["Перед визитом", "faq"],
  ["Отзывы", "reviews"],
  ["Контакты", "contacts"],
];

export default function SiteNavigation({
  onBooking,
  onGarage,
}: {
  onBooking: () => void;
  onGarage: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!menu) return;
    const previous = document.activeElement as HTMLElement | null;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        previous?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [menu]);

  useEffect(() => {
    let frame = 0;
    let positions: { id: string; top: number }[] = [];
    let line = 240;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 32);
      let active = "hero";
      for (const section of positions) {
        if (section.top <= y + line) active = section.id;
      }
      setActiveSection(active);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      positions = Array.from(
        document.querySelectorAll<HTMLElement>("main > section[id]"),
        (section) => ({
          id: section.id,
          top: section.getBoundingClientRect().top + window.scrollY,
        }),
      );
      line = Math.min(innerHeight * 0.4, innerWidth < 768 ? 237 : 245);
      schedule();
    };
    const observer = new ResizeObserver(measure);
    const main = document.querySelector("main");
    if (main) observer.observe(main);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
    };
  }, []);
  return (
    <>
      <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
        <div className="header-inner">
          <a href="#hero" className="logo" aria-label="MOTORPOINT — на главную">
            MOTORPOINT
            <span />
          </a>
          <nav className="desktop-nav" aria-label="Главное меню">
            {links.map(([label, id]) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={activeSection === id ? "location" : undefined}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <button className="garage-button" onClick={() => onGarage()}>
              <UserRound size={18} aria-hidden="true" />
              <span>Мой гараж</span>
            </button>
            <button
              className="button primary header-book"
              onClick={() => {
                setMenu(false);
                onBooking();
              }}
            >
              Записаться
            </button>
            <button
              className="icon-button menu-toggle"
              aria-label={menu ? "Закрыть меню" : "Открыть меню"}
              aria-expanded={menu}
              aria-controls="mobile-menu"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {menu && (
          <nav
            id="mobile-menu"
            className="mobile-nav"
            aria-label="Мобильное меню"
          >
            {links.map(([label, id]) => (
              <a
                href={`#${id}`}
                key={id}
                aria-current={activeSection === id ? "location" : undefined}
                onClick={() => setMenu(false)}
              >
                {label}
              </a>
            ))}
            <button
              onClick={() => {
                setMenu(false);
                onGarage();
              }}
            >
              <UserRound size={18} aria-hidden="true" />
              Мой гараж
            </button>
          </nav>
        )}
      </header>
      <ScrollSectionLabel activeId={activeSection} />
    </>
  );
}

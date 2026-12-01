import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  X,
  Wrench,
  ScanLine,
  Settings2,
  Disc3,
  Gauge,
  Clock3,
  MapPin,
  Plus,
  Maximize2,
  ChevronRight,
  FileCheck2,
  ExternalLink,
} from "lucide-react";
import content from "./data/content.json";
import {
  categories,
  emptyVehicle,
  estimate,
  money,
  readStore,
  saveBooking,
  track,
  writeStore,
} from "./domain.mjs";
import type { Booking, Store, Vehicle } from "./types";
import { Modal, SectionTitle } from "./components/UI";
import { FaqPro } from "@/components/ui/faq-pro";

import ForgeHardwareHero from "@/components/ui/forge-hardware-hero";
import { PerspectiveGallery } from "@/components/ui/perspective-gallery";
import SiteNavigation from "./components/SiteNavigation";
import Reveal from "./components/Reveal";
import StripControls from "./components/StripControls";

import type { Photo } from "./components/PhotoViewer";
import ContactChannels from "./components/ContactChannels";
import Inquiry from "./components/Inquiry";

const Prices = lazy(() =>
  import("./components/Services").then((module) => ({
    default: module.Prices,
  })),
);
const BookingSection = lazy(() => import("./components/Booking"));
const PhotoViewer = lazy(() => import("./components/PhotoViewer"));
const Garage = lazy(() => import("./components/Garage"));
const ServiceMap = lazy(() => import("./components/Map"));
const icons = [
  ScanLine,
  Wrench,
  Settings2,
  Gauge,
  Disc3,
  Disc3,
  Settings2,
  Plus,
];
const casePhotos = ["work-oil", "work-suspension", "work-brakes", "work-tires"];
const equipment = [
  ["Диагностическое оборудование", "Компьютерная проверка систем автомобиля."],
  [
    "Профессиональные подъёмники",
    "Удобный доступ к узлам автомобиля и осмотр ходовой части.",
  ],
  ["Шиномонтажное оборудование", "Обслуживание и балансировка колёс."],
  [
    "Зона ожидания",
    "Комфортное пространство для клиента во время обслуживания.",
  ],
];
const faqItems = [
  ...[
    content.faq[0],
    content.faq[5],
    content.faq[6],
    content.faq[3],
    content.faq[2],
    content.faq[1],
    content.faq[4],
    ...content.faq.slice(7),
  ],
  {
    question: "Как проходит визит?",
    answer:
      "Выбираете автомобиль и работы, затем дату и время. После осмотра специалист согласовывает смету. Выполняем согласованные работы, проверяем результат и выдаём автомобиль с перечнем обслуживания.",
  },
  {
    question: "Где посмотреть документы и квалификацию?",
    answer:
      "В демонстрационном проекте действительные документы не представлены. Они будут опубликованы после предоставления владельцем сервиса.",
  },
].map((item, index) => ({
  ...item,
  id: `faq-${index}`,
}));

type Dialog =
  | { kind: "about" }
  | { kind: "guarantee" }
  | { kind: "document" }
  | { kind: "map" }
  | { kind: "phone" }
  | { kind: "case"; index: number }
  | null;

export default function App() {
  const [vehicle, setVehicle] = useState<Vehicle>({ ...emptyVehicle });
  const [ids, setIds] = useState<string[]>([]);
  const [priceCategory, setPriceCategory] = useState("Все услуги");
  const [store, setStore] = useState<Store>(() => readStore(localStorage));
  const [garage, setGarage] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [gallery, setGallery] = useState<{
    photos: Photo[];
    index: number;
  } | null>(null);
  const [workspace, setWorkspace] = useState<
    "booking" | "prices" | "cases" | null
  >(null);
  const [moreReviews, setMoreReviews] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [editingId, setEditingId] = useState<string>();
  const [bookingKey, setBookingKey] = useState(0);
  const [mapVisible, setMapVisible] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const [notice, setNotice] = useState("");
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!mapRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setMapVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px" },
    );
    observer.observe(mapRef.current);
    return () => observer.disconnect();
  }, []);
  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    },
    [],
  );
  useEffect(() => {
    const targets = ["calculator", "booking", "prices", "cases"];
    const follow = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      const id = link?.getAttribute("href")?.slice(1);
      if (id && targets.includes(id)) {
        event.preventDefault();
        go(id);
      }
    };
    const hash = () => {
      const id = location.hash.slice(1);
      if (targets.includes(id)) go(id);
    };
    document.addEventListener("click", follow);
    window.addEventListener("hashchange", hash);
    hash();
    return () => {
      document.removeEventListener("click", follow);
      window.removeEventListener("hashchange", hash);
    };
  }, []);
  function notify(text: string) {
    setNotice(text);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(""), 6000);
  }
  function go(target: string) {
    if (["calculator", "booking", "prices", "cases"].includes(target)) {
      setWorkspace(
        target === "calculator"
          ? "booking"
          : (target as "booking" | "prices" | "cases"),
      );
      return;
    }
    requestAnimationFrame(() =>
      document.getElementById(target)?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "start",
      }),
    );
  }
  function openGarage() {
    setWorkspace(null);
    setGarage(true);
  }
  function updateStore(next: Store) {
    writeStore(localStorage, next);
    setStore(next);
  }
  function startBooking() {
    setEditingId(undefined);
    setDate("");
    setTime("");
    setBookingKey((k) => k + 1);
    track("booking_started");
    go("booking");
  }
  function chooseService(id: string, target: "calculator" | "booking") {
    setIds([id]);
    if (target === "booking") startBooking();
    else {
      track("calculator_start");
      go("calculator");
    }
  }
  function chooseVehicle(
    v: Vehicle,
    target: "calculator" | "booking",
    services?: string[],
  ) {
    setVehicle(v);
    if (services) setIds(services);
    setGarage(false);
    if (target === "booking") startBooking();
    else go("calculator");
  }
  function reschedule(b: Booking) {
    setVehicle(b.vehicle);
    setIds(b.serviceIds);
    setDate(b.date);
    setTime(b.time);
    setEditingId(b.id);
    setBookingKey((k) => k + 1);
    setGarage(false);
    go("booking");
  }
  function save() {
    const next = saveBooking(store.bookings, {
      id: editingId,
      vehicle,
      serviceIds: ids,
      date,
      time,
    });
    updateStore({ ...store, bookings: next });
    track("booking_completed");
  }
  function showCategory(cat: string) {
    setPriceCategory(cat);
    go("prices");
  }
  function openMap() {
    track("contact_clicked");
    setDialog({ kind: "map" });
  }
  return (
    <>
      <a href="#main" className="skip-link">
        Перейти к содержимому
      </a>
      <SiteNavigation onBooking={startBooking} onGarage={openGarage} />
      <main id="main">
        <ForgeHardwareHero
          onBooking={startBooking}
          onCalculate={() => {
            track("calculator_start");
            go("calculator");
          }}
        />
        <section id="services" className="section services-section">
          <div className="container">
            <SectionTitle
              title="Услуги и цены"
              text="Выберите, что нужно автомобилю. В прайсе указана стоимость работ; запчасти и материалы рассчитываются отдельно."
            >
              <button className="button secondary" onClick={() => go("prices")}>
                Все услуги и цены
              </button>
            </SectionTitle>
            <a className="text-button accent symptom-help" href="#contacts">
              Не знаю причину неисправности — нужна помощь
            </a>
            <div className="compact-services">
              {categories.slice(0, 6).map((c, i) => {
                const Icon = icons[i];
                return (
                  <Reveal
                    as="button"
                    className="compact-service"
                    key={c.id}
                    onClick={() => showCategory(c.id)}
                  >
                    <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
                    <span>
                      <b>{c.name}</b>
                      <small>{c.price}</small>
                    </span>
                    <ChevronRight size={18} aria-hidden="true" />
                  </Reveal>
                );
              })}
            </div>
            <p className="fine">
              Предварительный расчёт. Окончательная смета — после осмотра и
              согласования.
            </p>
          </div>
        </section>
        <section id="about" className="section about-section">
          <div className="container">
            <div className="about-grid about-intro">
              <Reveal className="about-copy">
                <h2>Мастерская и оснащение</h2>
                <p>
                  Найдём причину неисправности и объясним, что нужно сделать
                  сейчас, а что может подождать.
                </p>
                <div className="button-row">
                  <button
                    className="text-button accent"
                    onClick={() => chooseService("diag-computer", "booking")}
                  >
                    Записаться на диагностику
                  </button>
                  <button
                    className="text-button"
                    onClick={() => setWorkspace("cases")}
                  >
                    Примеры работ
                  </button>
                </div>
              </Reveal>
            </div>
            <PerspectiveGallery
              items={equipment.map(([title, text], i) => ({
                title,
                text,
                src: `/images/equipment-${i + 1}-800.webp`,
                srcSet: `/images/equipment-${i + 1}-480.webp 480w, /images/equipment-${i + 1}-800.webp 800w, /images/equipment-${i + 1}.webp 1024w`,
              }))}
              onExpand={(index) =>
                setGallery({
                  photos: equipment.map(([title], i) => ({
                    src: `/images/equipment-${i + 1}.webp`,
                    title,
                  })),
                  index,
                })
              }
            />
          </div>
        </section>
        <section id="team" className="section team-section">
          <div className="container">
            <SectionTitle title="Кто займётся вашим автомобилем">
              <span className="fine">Примеры профилей специалистов</span>
            </SectionTitle>
            <StripControls target="team-roster" label="Команда" />
            <div
              className="team-grid"
              id="team-roster"
              tabIndex={0}
              role="region"
              aria-label="Специалисты мастерской"
            >
              {content.team.map((person, i) => (
                <Reveal as="article" className="team-person" key={person.name}>
                  <img
                    src={`/images/team-waist-${i + 1}.webp`}
                    alt={`Вымышленный профиль: ${person.name}, ${person.role}`}
                    width="768"
                    height="1024"
                    loading="lazy"
                  />
                  <div>
                    <h3>{person.name}</h3>
                    <p className="team-role">{person.role}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
        <section id="reviews" className="section reviews-section">
          <div className="container">
            <SectionTitle
              title="Обслуживание глазами клиента"
              text="О записи, качестве работ и общении с сервисом."
            />
            <StripControls target="review-roster" label="Отзывы" />
            <div className="reviews-layout">
              {[
                content.reviews.slice(0, 2),
                ...(moreReviews ? [content.reviews.slice(2, 6)] : []),
              ].map((group, groupIndex) => (
                <div
                  className={`reviews-grid ${groupIndex ? "reviews-extra" : ""}`}
                  id={groupIndex ? "extra-reviews" : "review-roster"}
                  key={groupIndex}
                  tabIndex={groupIndex ? undefined : 0}
                  role="region"
                  aria-label={
                    groupIndex ? "Дополнительные отзывы" : "Отзывы клиентов"
                  }
                >
                  {group.map((r) => (
                    <Reveal as="article" className="review" key={r.name}>
                      <div className="review-person">
                        <span className="avatar">{r.initials}</span>
                        <div>
                          <h3>{r.name}</h3>
                          <span
                            className="stars"
                            aria-label={`${r.stars} из 5`}
                          >
                            {"★".repeat(r.stars)}
                            <span aria-hidden="true">
                              {"☆".repeat(5 - r.stars)}
                            </span>
                          </span>
                        </div>
                      </div>
                      <p>{r.text}</p>
                      <span className="review-service">{r.service}</span>
                    </Reveal>
                  ))}
                </div>
              ))}
            </div>
            <button
              className="button secondary reviews-more"
              aria-expanded={moreReviews}
              onClick={() => setMoreReviews(!moreReviews)}
            >
              {moreReviews ? "Свернуть отзывы" : "Ещё отзывы"}
            </button>
          </div>
        </section>
        <section id="faq" className="section faq-section">
          <div className="container faq-layout">
            <Reveal>
              <h2>Перед визитом</h2>
              <p className="muted">
                Всё, что полезно знать перед обращением в сервис.
              </p>
              <a href="#contacts" className="text-button accent">
                Остались вопросы? Свяжитесь с нами
              </a>
            </Reveal>
            <Reveal>
              <FaqPro
                initialLimit={5}
                items={faqItems}
                searchPlaceholder="Найти ответ на вопрос"
              />
            </Reveal>
          </div>
        </section>
        <section id="contacts" className="section contacts-section">
          <div className="container">
            <SectionTitle
              title="Остались вопросы? Свяжитесь с нами."
              text="Позвоните или напишите, если нужна помощь с выбором услуги."
            />
            <div className="contacts-layout">
              <Reveal className="contact-details">
                <div>
                  <MapPin size={21} aria-hidden="true" />
                  <div>
                    <h3>Санкт-Петербург</h3>
                    <p>
                      Условная точка на карте.
                      <br />
                      Фактический адрес не указан.
                    </p>
                  </div>
                </div>
                <div>
                  <Clock3 size={21} aria-hidden="true" />
                  <div>
                    <h3>Ежедневно, 09:00–20:00</h3>
                    <p>Пример расписания</p>
                  </div>
                </div>
                <ContactChannels />
                <Inquiry />
                <div className="contact-buttons">
                  <a className="button primary" href="#calculator">
                    Рассчитать стоимость
                  </a>
                  <button className="text-button" onClick={openMap}>
                    Открыть карту
                    <ExternalLink size={15} aria-hidden="true" />
                  </button>
                </div>
              </Reveal>
              <div ref={mapRef} className="map-container">
                {mapVisible ? (
                  <Suspense
                    fallback={
                      <div className="map-loading">Загружаем карту…</div>
                    }
                  >
                    <ServiceMap onExternal={openMap} />
                  </Suspense>
                ) : (
                  <div className="map-loading">
                    <MapPin size={32} aria-hidden="true" />
                    Санкт-Петербург
                  </div>
                )}
                <button className="text-button map-external" onClick={openMap}>
                  Открыть карту
                  <ExternalLink size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            <div>
              <a className="logo" href="#hero">
                MOTORPOINT
                <span />
              </a>
              <p>Диагностика, ремонт и обслуживание автомобилей</p>
            </div>
            <nav aria-label="Меню в подвале">
              {[
                ["Услуги", "services"],
                ["Калькулятор", "calculator"],
                ["Цены", "prices"],
                ["Перед визитом", "faq"],
                ["Контакты", "contacts"],
              ].map(([label, id]) => (
                <a href={`#${id}`} key={id}>
                  {label}
                </a>
              ))}
              <button className="text-button" onClick={() => setGarage(true)}>
                Мой гараж
              </button>
            </nav>
          </div>
          <div className="footer-bottom">
            <div>
              <span>© {new Date().getFullYear()} MOTORPOINT</span>
            </div>
            <a href="#hero" className="back-top" aria-label="Вернуться наверх">
              Наверх
              <ArrowUp size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
      {workspace && (
        <Modal
          wide
          className="workspace-modal"
          title={
            workspace === "prices"
              ? "Все услуги и цены"
              : workspace === "cases"
                ? "Примеры работ"
                : "Стоимость и запись"
          }
          onClose={() => {
            setWorkspace(null);
            if (
              ["calculator", "booking", "prices", "cases"].includes(
                location.hash.slice(1),
              )
            )
              history.replaceState(
                null,
                "",
                location.pathname + location.search,
              );
          }}
        >
          <Suspense fallback={<p role="status">Загружаем раздел…</p>}>
            {workspace === "booking" && (
              <>
                {" "}
                <BookingSection
                  key={bookingKey}
                  vehicle={vehicle}
                  setVehicle={setVehicle}
                  ids={ids}
                  setIds={setIds}
                  bookings={store.bookings}
                  editingId={editingId}
                  date={date}
                  setDate={setDate}
                  time={time}
                  setTime={setTime}
                  onSave={save}
                  openGarage={openGarage}
                  onHome={() => {
                    setWorkspace(null);
                    history.replaceState(
                      null,
                      "",
                      location.pathname + location.search + "#hero",
                    );
                    requestAnimationFrame(() =>
                      window.scrollTo({
                        top: 0,
                        behavior: matchMedia("(prefers-reduced-motion: reduce)")
                          .matches
                          ? "instant"
                          : "smooth",
                      }),
                    );
                  }}
                  onNew={() => {
                    setEditingId(undefined);
                    setDate("");
                    setTime("");
                  }}
                />
              </>
            )}
            {workspace === "prices" && (
              <>
                {" "}
                <Prices
                  category={priceCategory}
                  setCategory={setPriceCategory}
                  onChoose={chooseService}
                />
              </>
            )}
            {workspace === "cases" && (
              <>
                {" "}
                <section id="cases" className="section cases-section">
                  <div className="container">
                    <SectionTitle
                      title="Работы и результат"
                      text="Примеры типовых ситуаций, с которыми автовладельцы обращаются в сервис."
                    ></SectionTitle>
                    <div className="cases-grid">
                      {content.cases
                        .slice(0, content.cases.length)
                        .map((c, i) => (
                          <article className="case-card" key={c.name}>
                            <button
                              className="case-image"
                              aria-label={`Увеличить фото: ${c.category}`}
                              onClick={() =>
                                setGallery({
                                  photos: content.cases.map((item, n) => ({
                                    src: `/images/${casePhotos[n]}.webp`,
                                    title: item.category,
                                  })),
                                  index: i,
                                })
                              }
                            >
                              <img
                                src={`/images/${casePhotos[i]}-800.webp`}
                                srcSet={`/images/${casePhotos[i]}-480.webp 480w, /images/${casePhotos[i]}-800.webp 800w, /images/${casePhotos[i]}.webp 1400w`}
                                sizes="(max-width: 767px) 100vw, 50vw"
                                alt={`Иллюстрация: ${c.name}`}
                                loading="lazy"
                                width="720"
                                height="480"
                              />
                              <span className="photo-expand">
                                <Maximize2 size={17} />
                              </span>
                            </button>
                            <div className="case-copy">
                              <span className="case-category">
                                {c.category}
                              </span>
                              <h3>{c.name}</h3>
                              <dl className="case-outcome">
                                <div>
                                  <dt>Обращение</dt>
                                  <dd>{c.problem}</dd>
                                </div>
                                <div>
                                  <dt>Работы</dt>
                                  <dd>{c.work}</dd>
                                </div>
                                <div>
                                  <dt>Результат</dt>
                                  <dd>{c.result}</dd>
                                </div>
                              </dl>
                            </div>
                          </article>
                        ))}
                    </div>
                  </div>
                </section>
              </>
            )}
          </Suspense>
        </Modal>
      )}
      {gallery && (
        <Suspense
          fallback={
            <div className="toast" role="status">
              Открываем фотографию…
            </div>
          }
        >
          <PhotoViewer
            photos={gallery.photos}
            initialIndex={gallery.index}
            onClose={() => setGallery(null)}
          />
        </Suspense>
      )}
      {garage && (
        <Suspense
          fallback={
            <div className="toast" role="status">
              Открываем гараж…
            </div>
          }
        >
          <Garage
            store={store}
            update={updateStore}
            onClose={() => setGarage(false)}
            onChoose={chooseVehicle}
            onReschedule={reschedule}
          />
        </Suspense>
      )}
      {dialog && (
        <Modal
          title={
            dialog.kind === "about"
              ? "О проекте"
              : dialog.kind === "guarantee"
                ? "Как работает гарантия"
                : dialog.kind === "document"
                  ? "Сертификаты и квалификация"
                  : dialog.kind === "map"
                    ? "Условная точка на карте"
                    : dialog.kind === "phone"
                      ? "Контакты сервиса"
                      : content.cases[dialog.index].name
          }
          onClose={() => setDialog(null)}
          wide={dialog.kind === "case"}
        >
          {dialog.kind === "about" && (
            <p>
              MOTORPOINT — вымышленный автосервис и пример функционального сайта
              для автомобильного бизнеса. Цены, кейсы, отзывы, команда,
              расписание и условия обслуживания демонстрационные. Реальные
              заявки не принимаются. Для запуска сайта на базе настоящего
              автосервиса необходимы подтверждённые данные и подключение рабочих
              систем.
            </p>
          )}
          {dialog.kind === "guarantee" && (
            <>
              <p>
                В предлагаемой модели обслуживания предусмотрена гарантия на
                работы до 12 месяцев в зависимости от вида ремонта и
                согласованных условий. Гарантия на детали определяется
                применимыми условиями.
              </p>
              <p>
                Недостатки по вине сервиса устраняются в рамках гарантии.
                Выполненные работы и применимые условия документируются.
                Дополнительные платные работы выполняются после согласования.
              </p>
              <p className="muted">
                Условия предварительные: фактические сроки, исключения и порядок
                обращения подтверждаются владельцем действующего сервиса и не
                ограничивают законные права потребителя.
              </p>
            </>
          )}
          {dialog.kind === "document" && (
            <div className="empty-state">
              <FileCheck2 size={42} aria-hidden="true" />
              <h3>Документ не представлен</h3>
              <p>
                Документы о квалификации специалистов и оборудовании будут
                опубликованы после предоставления и проверки действительных
                материалов.
              </p>
            </div>
          )}
          {dialog.kind === "phone" && (
            <>
              <p>
                Действующий номер телефона будет указан при запуске настоящего
                автосервиса.
              </p>
              <p className="muted">
                В этой версии можно рассчитать стоимость и сохранить выбор услуг
                и времени на устройстве.
              </p>
              <button
                className="button primary"
                onClick={() => {
                  setDialog(null);
                  startBooking();
                }}
              >
                Записаться онлайн
              </button>
            </>
          )}
          {dialog.kind === "map" && (
            <>
              <p>
                Это условная географическая точка для демонстрации карты, а не
                адрес действующего сервиса.
              </p>
              <p className="muted">Санкт-Петербург · 59.9343, 30.3351</p>
              <a
                className="button primary"
                href="https://yandex.ru/maps/?ll=30.3351%2C59.9343&z=14&pt=30.3351%2C59.9343%2Cpm2rdm"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setDialog(null)}
              >
                Открыть условную точку
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            </>
          )}
          {dialog.kind === "case" &&
            (() => {
              const c = content.cases[dialog.index];
              return (
                <>
                  <img
                    className="lightbox-image"
                    src={`/images/${casePhotos[dialog.index]}.webp`}
                    alt={`Иллюстрация: ${c.name}`}
                  />
                  <dl className="case-details">
                    <dt>Задача</dt>
                    <dd>{c.problem}</dd>
                    <dt>Работы</dt>
                    <dd>{c.work}</dd>
                    <dt>Результат</dt>
                    <dd>{c.result}</dd>
                    <dt>Базовый ориентир работ</dt>
                    <dd>
                      от{" "}
                      {money(
                        estimate(
                          {
                            make: c.make,
                            model: c.model,
                            year: "2020",
                            custom: false,
                          },
                          [c.serviceId],
                        ).total,
                      )}{" "}
                      · без запчастей
                    </dd>
                  </dl>
                  <button
                    className="button primary"
                    onClick={() => {
                      setVehicle({
                        make: c.make,
                        model: c.model,
                        year: "2020",
                        custom: false,
                      });
                      setIds([c.serviceId]);
                      setDialog(null);
                      go("calculator");
                      notify("Автомобиль и услуга добавлены в калькулятор");
                    }}
                  >
                    Рассчитать похожую услугу
                  </button>
                </>
              );
            })()}
        </Modal>
      )}
      {notice && (
        <div className="toast" role="status">
          {notice}
          <button
            className="icon-button"
            aria-label="Закрыть уведомление"
            onClick={() => setNotice("")}
          >
            <X size={17} />
          </button>
        </div>
      )}
    </>
  );
}

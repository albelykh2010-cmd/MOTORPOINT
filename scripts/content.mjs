import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const spec = readFileSync(new URL("../SPEC.md", import.meta.url), "utf8");
const section = (start, end) => spec.split(start)[1]?.split(end)[0] ?? "";
const rows = (s) =>
  s
    .split("\n")
    .filter((x) => x.startsWith("|"))
    .map((x) =>
      x
        .split("|")
        .slice(1, -1)
        .map((y) => y.trim()),
    )
    .filter((x) => !x[0].startsWith("-"));
const services = rows(section("## 5.", "## 6."))
  .filter((x) => /^[a-z][a-z-]+$/.test(x[0]))
  .map(([id, category, name, price, duration]) => ({
    id,
    category,
    name,
    basePrice: price === "—" ? null : Number(price),
    durationMinutes: duration === "—" ? null : Number(duration),
    includedServiceIds:
      id === "maintenance"
        ? ["oil", "filter-oil", "filter-air", "filter-cabin"]
        : [],
  }));
const advantages = rows(section("### 14.3.", "### 14.4."))
  .slice(1)
  .map(([title, text]) => ({ title, text }));
const categories = rows(section("### 14.4.", "### 14.5."))
  .slice(1)
  .map(([name, description, price], i) => ({
    name,
    description,
    price,
    id: [
      "Диагностика",
      "ТО",
      "Двигатель",
      "Подвеска и рулевое",
      "Тормозная система",
      "Шиномонтаж",
      "Трансмиссия",
      "Дополнительно",
    ][i],
  }));
const team = rows(section("### 14.11.", "### 14.12."))
  .slice(1)
  .map(([name, role, text]) => ({ name, role, text }));
const reviews = rows(section("### 14.13.", "### 14.14."))
  .slice(1)
  .map(([name, initials, stars, service, text]) => ({
    name,
    initials,
    stars: Number(stars),
    service,
    text,
  }));
const faq = [
  ...section("### 14.15.", "### 14.16.").matchAll(
    /\*\*([^*]+\?)\*\*\s+([^\n]+)/g,
  ),
].map(([, question, answer]) => ({ question, answer: answer.trim() }));
const cases = [
  ...section("### 14.10.", "### 14.11.").matchAll(
    /\*\*Кейс \d — (.*?)\*\*\s+(?:Проблема|Задача): (.*?)\s+Работы: (.*?)\s+Результат: (.*?)\s+Категория: (.*?)\./g,
  ),
].map(([, name, problem, work, result, category], i) => ({
  name,
  problem,
  work,
  result,
  category,
  make: ["Toyota", "Kia", "BMW", "Volkswagen"][i],
  model: ["Camry", "Sportage", "3 Series", "Tiguan"][i],
  serviceId: ["maintenance", "diag-suspension", "pads", "tires"][i],
}));
mkdirSync(new URL("../src/data", import.meta.url), { recursive: true });
writeFileSync(
  new URL("../src/data/content.json", import.meta.url),
  JSON.stringify(
    { services, advantages, categories, team, reviews, faq, cases },
    null,
    2,
  ),
);
console.log(
  `Контент: ${services.length} услуг, ${categories.length} категорий, ${cases.length} кейса, ${team.length} профиля, ${reviews.length} отзывов, ${faq.length} вопросов`,
);

import opentype from "opentype.js";
import { readFileSync } from "node:fs";

const chars =
  "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюяABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789₽";
for (const filename of [
  "Benzin/BENZIN-MEDIUM.TTF",
  "Benzin/BENZIN-BOLD.TTF",
  "Montserrat/MONTSERRAT-REGULAR.TTF",
  "Montserrat/MONTSERRAT-MEDIUM.TTF",
  "Montserrat/MONTSERRAT-SEMIBOLD.TTF",
  "Montserrat/MONTSERRAT-BOLD.TTF",
]) {
  const bytes = readFileSync(filename);
  const font = opentype.parse(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  );
  const missing = [...chars].filter((c) => font.charToGlyphIndex(c) === 0);
  console.log(
    `${filename}: ${missing.length ? "MISSING " + missing.join("") : "кириллица, латиница, цифры и ₽ — OK"}`,
  );
  if (missing.length) process.exitCode = 1;
}

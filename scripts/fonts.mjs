import { readFile, writeFile, mkdir } from "node:fs/promises";
import wawoff2 from "wawoff2";

const output = new URL("../public/fonts/", import.meta.url);
await mkdir(output, { recursive: true });
const fonts = [
  ["Benzin/BENZIN-MEDIUM.TTF", "benzin-medium.woff2"],
  ["Benzin/BENZIN-BOLD.TTF", "benzin-bold.woff2"],
  ["Benzin/BENZIN-EXTRABOLD.TTF", "benzin-extrabold.woff2"],
  ["Montserrat/MONTSERRAT-REGULAR.TTF", "montserrat-regular.woff2"],
  ["Montserrat/MONTSERRAT-MEDIUM.TTF", "montserrat-medium.woff2"],
  ["Montserrat/MONTSERRAT-SEMIBOLD.TTF", "montserrat-semibold.woff2"],
  ["Montserrat/MONTSERRAT-BOLD.TTF", "montserrat-bold.woff2"],
];
for (const [source, target] of fonts) {
  const input = await readFile(new URL(`../${source}`, import.meta.url));
  const result = await wawoff2.compress(input);
  await writeFile(new URL(target, output), result);
  console.log(`${target}: ${input.length} → ${result.length} bytes`);
}

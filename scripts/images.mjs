import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const output = new URL("../public/images/", import.meta.url);
await mkdir(output, { recursive: true });
const [hero, details, team] = process.argv.slice(2);
if (!hero)
  throw new Error(
    "Pass paths to the generated hero, detail contact sheet and team contact sheet",
  );
await sharp(hero)
  .resize({ width: 1920, withoutEnlargement: true })
  .webp({ quality: 86 })
  .toFile(fileURLToPath(new URL("hero.webp", output)));
await sharp(hero)
  .resize({ width: 900, withoutEnlargement: true })
  .webp({ quality: 82 })
  .toFile(fileURLToPath(new URL("hero-mobile.webp", output)));
if (details) {
  const { width, height } = await sharp(details).metadata();
  const w = Math.floor(width / 2),
    h = Math.floor(height / 2);
  const names = ["diagnostics", "maintenance", "workshop", "brakes"];
  for (let i = 0; i < 4; i++) {
    const buffer = await sharp(details)
      .extract({
        left: (i % 2) * w,
        top: Math.floor(i / 2) * h,
        width: w,
        height: h,
      })
      .webp({ quality: 87 })
      .toBuffer();
    await writeFile(new URL(`${names[i]}.webp`, output), buffer);
  }
  const cases = [
    ["maintenance", 0],
    ["diagnostics", 1],
    ["brakes", 3],
    ["workshop", 2],
  ];
  for (let i = 0; i < 4; i++) {
    const index = cases[i][1];
    await writeFile(
      new URL(`case-${i + 1}.webp`, output),
      await sharp(details)
        .extract({
          left: (index % 2) * w,
          top: Math.floor(index / 2) * h,
          width: w,
          height: h,
        })
        .resize(720, 480, { fit: "cover" })
        .webp({ quality: 85 })
        .toBuffer(),
    );
  }
}
if (team) {
  const { width, height } = await sharp(team).metadata();
  const w = Math.floor(width / 4);
  for (let i = 0; i < 4; i++)
    await writeFile(
      new URL(`team-${i + 1}.webp`, output),
      await sharp(team)
        .extract({ left: i * w, top: 0, width: w, height })
        .resize(500, 660, { fit: "cover", position: "attention" })
        .webp({ quality: 85 })
        .toBuffer(),
    );
}
console.log("Local WebP assets prepared");

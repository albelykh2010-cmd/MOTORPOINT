import sharp from "sharp";
import { writeFile } from "node:fs/promises";
const source = process.argv[2];
if (!source) throw new Error("Pass source contact sheet path");
const { width, height } = await sharp(source).metadata();
const w = Math.floor(width / 2),
  h = Math.floor(height / 2);
for (let i = 0; i < 4; i++)
  await writeFile(
    new URL(`../public/images/equipment-${i + 1}.webp`, import.meta.url),
    await sharp(source)
      .extract({
        left: (i % 2) * w + 6,
        top: Math.floor(i / 2) * h + 6,
        width: w - 12,
        height: h - 12,
      })
      .webp({ quality: 92 })
      .toBuffer(),
  );

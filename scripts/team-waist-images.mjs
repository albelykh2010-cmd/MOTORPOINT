import sharp from "sharp";
import { writeFile } from "node:fs/promises";
const source = process.argv[2];
if (!source) throw new Error("Pass the 2x2 portrait contact sheet");
const { width, height } = await sharp(source).metadata();
const w = Math.floor(width / 2),
  h = Math.floor(height / 2);
for (let i = 0; i < 4; i++)
  await writeFile(
    new URL(`../public/images/team-waist-${i + 1}.webp`, import.meta.url),
    await sharp(source)
      .extract({
        left: (i % 2) * w + 4,
        top: Math.floor(i / 2) * h + 4,
        width: w - 8,
        height: h - 8,
      })
      .webp({ quality: 91 })
      .toBuffer(),
  );

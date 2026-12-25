/**
 * Draw public/templates/<id>.png from the real PDF renderer, so the pictures in
 * the template picker and on the landing page are what a customer downloads.
 *
 *   pnpm templates:preview
 *
 * Run it after changing lib/templates.ts or lib/pdf/generator.tsx, and commit
 * the result. Needs `pdftoppm` (package poppler-utils on Debian and Ubuntu,
 * poppler on Arch and macOS).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { generateCVPDF } from "@/lib/pdf/generator";
import { SAMPLE_CV } from "@/lib/sample-cv";
import { TEMPLATES } from "@/lib/templates";

const ACCENTS: Record<string, string> = {
  "classic-professional": "#1d4ed8",
  "executive-bold": "#1e3a5f",
  "creative-modern": "#7c3aed",
  "tech-developer": "#0f766e",
  "minimalist-elegant": "#374151",
  "academic-researcher": "#7f1d1d",
};

async function main() {
  const work = mkdtempSync(path.join(tmpdir(), "cv-templates-"));
  mkdirSync("public/templates", { recursive: true });

  try {
    for (const { id } of TEMPLATES) {
      const pdf = await generateCVPDF({
        ...SAMPLE_CV,
        templateId: id,
        accentColor: ACCENTS[id] ?? "#1d4ed8",
      });
      const file = path.join(work, id);
      writeFileSync(`${file}.pdf`, pdf);
      execFileSync("pdftoppm", [
        "-png", "-r", "110", "-f", "1", "-singlefile", `${file}.pdf`, file,
      ]);
      const { size } = await sharp(`${file}.png`)
        .resize({ width: 800 })
        .png({ palette: true, quality: 90 })
        .toFile(`public/templates/${id}.png`);
      console.log(`${id}: ${Math.round(size / 1024)} KB`);
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

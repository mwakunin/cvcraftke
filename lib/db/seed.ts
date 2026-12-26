// lib/db/seed.ts
import { sql } from "drizzle-orm";
import { TEMPLATES, templatePreviewPath } from "@/lib/templates";
import { db } from "./index";
import { templates } from "./schema";

/**
 * Copy the template catalog into the database. `cvs.templateId` points at these
 * rows and the paywall reads `isPremium` from them.
 *
 * Safe to run again: it updates rows that exist, so a change to the catalog
 * reaches a database that was seeded earlier. It never deletes a template,
 * because saved CVs may still point at it.
 */
async function seed() {
  const rows = TEMPLATES.map(({ design, ...template }) => ({
    ...template,
    previewImage: templatePreviewPath(template.id),
    config: {
      layout: design.layout,
      fontFamily: design.font,
      fontSize: design.fontSize,
      lineHeight: design.lineHeight,
      sectionSpacing: design.sectionSpacing,
    },
  }));

  await db
    .insert(templates)
    .values(rows)
    .onConflictDoUpdate({
      target: templates.id,
      set: {
        name: sql`excluded.name`,
        description: sql`excluded.description`,
        category: sql`excluded.category`,
        isPremium: sql`excluded.is_premium`,
        previewImage: sql`excluded.preview_image`,
        config: sql`excluded.config`,
        updatedAt: new Date(),
      },
    });

  console.log(`Seeded ${rows.length} templates.`);
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  });

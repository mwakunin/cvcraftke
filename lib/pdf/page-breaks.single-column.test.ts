import { expect, it } from "vitest";
import { TEMPLATES } from "@/lib/templates";
import { pageBreakProblems } from "@/lib/test/pdf";

// In two files so that they run at the same time: each draws dozens of PDFs.
const templates = TEMPLATES.filter(
  ({ design }) => design.layout === "single-column"
);

it.each(templates)("$name breaks cleanly across pages", async ({ id }) => {
  expect(await pageBreakProblems(id)).toEqual([]);
}, 60_000);

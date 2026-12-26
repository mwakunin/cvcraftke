// components/landing/Templates.tsx
import Image from "next/image";
import { PRODUCTS, formatKes } from "@/lib/plans";
import { SAMPLE_CV } from "@/lib/sample-cv";
import {
  TEMPLATES,
  TEMPLATE_COUNT,
  templatePreviewPath,
} from "@/lib/templates";
import { capitalise } from "@/lib/utils";

const person = `${SAMPLE_CV.personalInfo.fullName}, ${SAMPLE_CV.experience[0].position.toLowerCase()}`;

/** Real downloads, drawn by `pnpm templates:preview`. Pressing one enlarges it. */
export function Templates() {
  return (
    <section
      id="designs"
      className="flex flex-col gap-7 bg-muted py-[clamp(52px,7vw,92px)]"
    >
      <div className="page-width flex flex-col gap-3">
        <h2 className="heading-section">
          {capitalise(TEMPLATE_COUNT)} designs, in any colour.
        </h2>
        <p className="max-w-[46ch] text-muted-foreground">
          Change the design whenever you like. Your words stay where they are.
        </p>
      </div>

      <ul
        aria-label={`The ${TEMPLATE_COUNT} designs`}
        className="page-width flex snap-x snap-proximity scroll-pl-5 gap-[18px] overflow-x-auto pt-1 pb-[22px] laptop:overflow-visible laptop:pb-0"
      >
        {TEMPLATES.map((template) => (
          <li
            key={template.id}
            className="w-[212px] shrink-0 snap-start laptop:w-auto laptop:min-w-0 laptop:flex-1"
          >
            <a href={templatePreviewPath(template.id)} className="block">
              <Image
                src={templatePreviewPath(template.id)}
                alt={`A CV for ${person}, in the ${template.name} design`}
                width={800}
                height={1131}
                sizes="(min-width: 900px) 180px, 212px"
                className="h-auto w-full bg-white shadow-sheet"
              />
            </a>
            <p className="pt-3 leading-tight font-bold">{template.name}</p>
            <p className="leading-tight text-muted-foreground">
              {template.isPremium
                ? `From KES ${formatKes(PRODUCTS.single_cv.amountKes)}`
                : "Free"}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

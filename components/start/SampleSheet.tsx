import type { ReactNode } from "react";
import { formatCvDate } from "@/lib/cv-document";
import { CV_FONTS } from "@/lib/cv-fonts";
import { SAMPLE_CV } from "@/lib/sample-cv";
import { cn } from "@/lib/utils";

const [firstSentence] = SAMPLE_CV.summary.split(/(?<=\.)\s/);

/**
 * An invented person's CV. `fields` takes the place of the name and job at the
 * top, for the visitor to fill in. Drawn like the free design, but at a size that can be
 * typed on: components/cv-builder/CVPreview.tsx shrinks with its container.
 */
export function SampleSheet({
  fields,
  className,
}: {
  fields?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-[760px] flex-col gap-5 bg-white px-[clamp(18px,5vw,40px)] pt-6 text-[14px] leading-normal text-[#1f2937] shadow-paper",
        className
      )}
      style={{ fontFamily: CV_FONTS.Inter }}
    >
      {fields ? (
        <>
          {fields}
          <p className="-mb-1.5 font-sans text-base text-muted-foreground">
            The rest is an example for now.
          </p>
        </>
      ) : (
        <div>
          <p className="text-[clamp(25px,7vw,34px)] leading-tight font-bold text-[#1d4ed8]">
            {SAMPLE_CV.personalInfo.fullName}
          </p>
          <p className="text-lg font-semibold text-[#374151]">
            {SAMPLE_CV.experience[0].position}
          </p>
        </div>
      )}
      <Section title="Professional Summary">
        <p>{firstSentence}</p>
      </Section>
      <Section title="Work Experience">
        {SAMPLE_CV.experience.slice(0, 2).map((job) => (
          <Entry
            key={job.id}
            heading={job.position}
            detail={`${job.company}, ${job.location}`}
            dates={`${formatCvDate(job.startDate)} – ${job.current ? "Present" : formatCvDate(job.endDate)}`}
          >
            <ul className="mt-2 flex list-disc flex-col gap-[3px] pl-[18px]">
              {job.achievements.slice(0, 2).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </Entry>
        ))}
      </Section>
      <Section title="Education">
        {SAMPLE_CV.education.map((school) => (
          <Entry
            key={school.id}
            heading={`${school.degree} in ${school.field}`}
            detail={`${school.institution}, ${school.location}`}
            dates={`${school.startDate} – ${school.endDate}`}
          />
        ))}
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="border-b-2 border-[#1d4ed8] pb-[5px] text-[13px] font-bold tracking-wider text-[#1d4ed8] uppercase">
        {title}
      </p>
      {children}
    </div>
  );
}

function Entry({
  heading,
  detail,
  dates,
  children,
}: {
  heading: string;
  detail: string;
  dates: string;
  children?: ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-bold">{heading}</p>
        <p className="text-[12px] whitespace-nowrap text-[#4b5563]">{dates}</p>
      </div>
      <p className="text-[#4b5563]">{detail}</p>
      {children}
    </div>
  );
}

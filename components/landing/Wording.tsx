// components/landing/Wording.tsx
import { CV_FONTS } from "@/lib/cv-fonts";

/**
 * What the wording help does, shown on one line of a job. The marks are the
 * point: every fact in the result was in what the person typed.
 */
export function Wording() {
  return (
    <section className="page-width grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] items-center gap-x-18 gap-y-8 py-[clamp(56px,8vw,104px)]">
      <div className="flex flex-col gap-3.5">
        <h2 className="heading-section">
          Say it your way. It comes out like a CV.
        </h2>
        <p className="max-w-[44ch] text-muted-foreground">
          Write what you did as you’d tell a friend. You get three versions to
          choose from, and you can change any of them.
        </p>
      </div>
      <div>
        <div className="rounded-t-lg bg-muted px-[22px] pt-5 pb-[26px]">
          <p className="font-medium text-muted-foreground">What you type</p>
          <p className="pt-1.5 text-[19px]">
            was in charge of deliveries. we re-planned <mark>14 routes</mark> and
            average time went from <mark>72</mark> hours to <mark>41</mark>
          </p>
        </div>
        <div className="mx-3.5 -mt-2.5 bg-white px-[22px] py-5 shadow-sheet">
          <p className="font-medium text-muted-foreground">
            One of the three versions
          </p>
          <p
            className="pt-1.5 leading-relaxed text-[#1f2937]"
            style={{ fontFamily: CV_FONTS.Inter }}
          >
            Cut average delivery time from <mark>72</mark> to <mark>41</mark>{" "}
            hours by re-planning <mark>14 routes</mark>.
          </p>
        </div>
        <p className="max-w-[48ch] pt-5 text-muted-foreground">
          The marked facts are yours. The AI is told to add none of its own. Read
          each line before you send it.
        </p>
      </div>
    </section>
  );
}

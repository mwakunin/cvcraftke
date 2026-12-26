// components/landing/Hero.tsx
import Link from "next/link";
import { SampleSheet } from "@/components/start/SampleSheet";
import { StartHere } from "@/components/start/StartFields";
import { Button } from "@/components/ui/button";
import { PRODUCTS, formatKes } from "@/lib/plans";

/** The product itself: the first two lines of a CV, ready to be typed on. */
export function Hero() {
  return (
    <section className="bg-highlight">
      <div className="page-width grid gap-x-18 gap-y-[22px] pt-[clamp(14px,4vw,52px)] laptop:grid-cols-[minmax(0,1fr)_minmax(0,520px)] laptop:grid-rows-[auto_1fr]">
        <div className="flex flex-col gap-4">
          <h1 className="text-[clamp(46px,6.3vw,80px)] leading-[0.93] font-bold tracking-[-0.035em]">
            <span className="block">Make your CV.</span>{" "}
            <span className="block text-balance">Start with your name.</span>
          </h1>
          <p className="max-w-[34ch] text-[clamp(18px,1.7vw,21px)]">
            Write it straight onto the page. CVCraft lays out the rest and helps
            with the wording.
          </p>
        </div>

        <div className="-mx-5 max-h-[374px] overflow-hidden px-5 laptop:col-start-2 laptop:row-span-2 laptop:row-start-1 laptop:h-[640px] laptop:max-h-none">
          <SampleSheet fields={<StartHere next="/register" />} />
        </div>

        <div className="flex flex-col items-start gap-3 pb-9">
          <Button size="lg" className="w-full laptop:w-[260px]" asChild>
            <Link href="/register">Start my CV</Link>
          </Button>
          <p className="max-w-[40ch]">
            Free to make and download with our watermark on it. KES&nbsp;
            {formatKes(PRODUCTS.single_cv.amountKes)} by M-Pesa takes it off.
          </p>
        </div>
      </div>
    </section>
  );
}

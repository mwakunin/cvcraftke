// components/landing/Features.tsx

/** The two things besides a CV. */
export function Features() {
  return (
    <section className="page-width grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-x-18 gap-y-9 pb-[clamp(56px,8vw,104px)]">
      <div className="flex flex-col gap-2">
        <h2 className="heading-block">When they ask for a cover letter</h2>
        <p className="max-w-[50ch] text-muted-foreground">
          Name the job and the company, paste the advert if you have it, and get a
          letter written from your CV. The date, greeting, and sign-off are done
          for you.
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="heading-block">When you want a link to send</h2>
        <p className="max-w-[50ch] text-muted-foreground">
          Turn your CV into a website with its own address. People can write to
          you from it, and your phone number and email stay off the page.
        </p>
      </div>
    </section>
  );
}

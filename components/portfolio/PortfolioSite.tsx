import type { CSSProperties, ReactNode } from "react";
import { accentAsFill, accentAsText, safeAccent, textOn } from "@/lib/colour";
import type { CvEntry, CvSection } from "@/lib/cv-document";
import { CV_FONTS } from "@/lib/cv-fonts";
import {
  portfolioFont,
  portfolioTheme,
  type PortfolioSettings,
  type PortfolioTheme,
  type PublicProfile,
} from "@/lib/portfolio";
import { cn } from "@/lib/utils";
import { ContactForm } from "./ContactForm";

/**
 * A portfolio website, in one of four designs.
 *
 * The builder shows this same component as its live preview, so it holds no
 * state and reads nothing but its props, and it lays itself out by the width of
 * its container (`@3xl:` and so on) rather than of the window.
 *
 * The accent is available as `--accent`, with `--on-accent` for text on top of
 * it and `--accent-ink` for accent-coloured text on white. The owner can pick
 * any colour, so never use `--accent` for text directly.
 */
interface PortfolioSiteProps {
  profile: PublicProfile;
  settings: PortfolioSettings;
  /** Missing in the builder, where the portfolio may not exist yet. */
  portfolioId?: string;
}

/** Tailwind's own. app/globals.css makes ours bigger, and this isn't our page. */
const TEXT_SIZES = {
  "--text-xs": "0.75rem",
  "--text-xs--line-height": "calc(1 / 0.75)",
  "--text-sm": "0.875rem",
  "--text-sm--line-height": "calc(1.25 / 0.875)",
  "--text-base": "1rem",
  "--text-base--line-height": "1.5",
};

export function PortfolioSite({
  profile,
  settings,
  portfolioId,
}: PortfolioSiteProps) {
  const accent = accentAsFill(safeAccent(settings.primaryColor));
  const onAccent = textOn(accent);
  const accentInk = accentAsText(accent);
  const Theme = THEMES[portfolioTheme(settings.theme)];

  return (
    <div
      className="@container min-h-full bg-white text-base text-[#1b2330] [overflow-wrap:anywhere] selection:bg-[var(--accent)] selection:text-[var(--on-accent)]"
      style={
        {
          ...TEXT_SIZES,
          fontFamily: CV_FONTS[portfolioFont(settings.fontFamily)],
          colorScheme: "light",
          "--accent": accent,
          "--on-accent": onAccent,
          "--accent-ink": accentInk,
          // Text on a button filled with --on-accent.
          "--on-inverse": onAccent === "#ffffff" ? accentInk : accent,
        } as CSSProperties
      }
    >
      <Theme
        profile={profile}
        actions={(className) => (
          <Actions
            profile={profile}
            settings={settings}
            portfolioId={portfolioId}
            className={className}
          />
        )}
        contact={
          settings.showContactForm ? (
            <ContactForm portfolioId={portfolioId} name={profile.name} />
          ) : null
        }
      />
    </div>
  );
}

interface ThemeProps {
  profile: PublicProfile;
  actions: (className?: string) => ReactNode;
  contact: ReactNode;
}

const THEMES: Record<PortfolioTheme, (props: ThemeProps) => ReactNode> = {
  minimal: Minimal,
  modern: Modern,
  creative: Creative,
  professional: Professional,
};

/** One narrow column. The dates sit beside each job, so it scans as a timeline. */
function Minimal({ profile, actions, contact }: ThemeProps) {
  return (
    <div className="mx-auto max-w-3xl px-6 pt-16 pb-10 @3xl:pt-28">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">{profile.name}</h1>
        <Headline className="mt-1 text-lg">{profile.headline}</Headline>
        <About className="mt-8 max-w-2xl text-lg leading-relaxed">
          {profile.about}
        </About>
        {actions("mt-8")}
      </header>
      <main>
        {profile.sections.map((section) => (
          <section key={section.id} className="mt-16">
            <h2 className="text-lg font-semibold text-[var(--accent-ink)]">
              {section.title}
            </h2>
            <SectionBody section={section} dates="beside" className="mt-5" />
          </section>
        ))}
        <ContactSection
          className="mt-16 space-y-5"
          heading="text-lg font-semibold text-[var(--accent-ink)]"
        >
          {contact}
        </ContactSection>
      </main>
      <Footer name={profile.name} className="mt-20" />
    </div>
  );
}

/** Who they are stays in view on the left while the work scrolls past. */
function Modern({ profile, actions, contact }: ThemeProps) {
  return (
    <div className="@4xl:grid @4xl:grid-cols-[21rem_minmax(0,1fr)]">
      <header className="bg-[color-mix(in_srgb,var(--accent)_10%,white)] px-6 py-12 @4xl:min-h-screen @4xl:px-10 @4xl:py-16">
        <div className="mx-auto max-w-2xl @4xl:sticky @4xl:top-16">
          <h1 className="text-4xl leading-[1.1] font-bold tracking-tight">
            {profile.name}
          </h1>
          <Headline className="mt-3 text-lg">{profile.headline}</Headline>
          {actions("mt-8")}
          <nav aria-label="Sections" className="mt-12 hidden @4xl:block">
            <ul className="space-y-2">
              {[
                ...profile.sections.map(({ id, title }) => ({ id, title })),
                ...(contact ? [{ id: "contact", title: "Contact" }] : []),
              ].map(({ id, title }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="underline-offset-4 hover:text-[var(--accent-ink)] hover:underline"
                  >
                    {title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <div className="px-6 py-12 @4xl:px-16 @4xl:py-16">
        <main className="mx-auto max-w-2xl space-y-16 @4xl:mx-0">
          <About className="text-xl leading-relaxed">{profile.about}</About>
          {profile.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-10">
              <h2 className="text-2xl font-bold tracking-tight">
                {section.title}
              </h2>
              <SectionBody section={section} dates="below" className="mt-6" />
            </section>
          ))}
          <ContactSection
            className="space-y-5"
            heading="text-2xl font-bold tracking-tight"
          >
            {contact}
          </ContactSection>
        </main>
        <Footer
          name={profile.name}
          className="mx-auto mt-20 max-w-2xl @4xl:mx-0"
        />
      </div>
    </div>
  );
}

/** The name does the work: as large as its longest word allows, on their colour. */
function Creative({ profile, actions, contact }: ThemeProps) {
  const longestWord = Math.max(
    ...profile.name.split(/\s+/).map((word) => word.length),
    1
  );
  // Letters average about 0.6em wide here, so this fits the word on the page.
  const nameSize = `clamp(2.25rem, ${Math.min(16, 150 / longestWord).toFixed(1)}cqw, 13rem)`;

  return (
    <>
      <header className="bg-[var(--accent)] px-6 pt-10 pb-12 text-[var(--on-accent)] @3xl:px-12 @3xl:pt-14 @3xl:pb-16">
        <h1
          className="-ml-[0.04em] leading-[0.92] font-bold tracking-[-0.045em]"
          style={{ fontSize: nameSize }}
        >
          {profile.name.split(/\s+/).map((word, index) => (
            <span key={index} className="block">
              {word}{" "}
            </span>
          ))}
        </h1>
        <div className="mt-12 grid gap-x-12 gap-y-6 @3xl:mt-20 @3xl:grid-cols-[1fr_2fr]">
          <p className="text-xl font-semibold">{profile.headline}</p>
          <div>
            <About className="max-w-2xl text-xl leading-relaxed">
              {profile.about}
            </About>
            {actions(
              "mt-8 [--accent-ink:var(--on-accent)] [--button:var(--on-accent)] [--on-button:var(--on-inverse)]"
            )}
          </div>
        </div>
      </header>
      <main className="px-6 @3xl:px-12">
        {profile.sections.map((section) => (
          <section
            key={section.id}
            className="grid gap-x-12 gap-y-6 pt-16 @3xl:grid-cols-[1fr_2fr] @3xl:pt-24"
          >
            <h2 className="text-3xl leading-tight font-bold tracking-tight text-[var(--accent-ink)]">
              {section.title}
            </h2>
            <SectionBody
              section={section}
              dates="below"
              className="max-w-2xl"
              groupClassName="text-2xl leading-snug font-semibold"
            />
          </section>
        ))}
        <ContactSection
          className="grid gap-x-12 gap-y-6 pt-16 @3xl:grid-cols-[1fr_2fr] @3xl:pt-24"
          heading="text-3xl leading-tight font-bold tracking-tight text-[var(--accent-ink)]"
        >
          {contact}
        </ContactSection>
      </main>
      <Footer name={profile.name} className="mx-6 mt-20 mb-10 @3xl:mx-12" />
    </>
  );
}

/** Set like a formal document: headings in the margin, dates to the right. */
function Professional({ profile, actions, contact }: ThemeProps) {
  const row =
    "grid gap-x-10 gap-y-5 border-t border-[#d5dae1] py-10 @3xl:grid-cols-[13rem_minmax(0,1fr)]";

  return (
    <div className="border-t-8 border-[var(--accent)]">
      <div className="mx-auto max-w-5xl px-6 @3xl:px-10">
        <header className="flex flex-col gap-6 py-10 @3xl:flex-row @3xl:items-end @3xl:justify-between @3xl:py-14">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">{profile.name}</h1>
            <Headline className="mt-2 text-xl">{profile.headline}</Headline>
          </div>
          {actions("@3xl:justify-end")}
        </header>
        <main>
          {profile.about && (
            <section className={row}>
              <h2 className="text-lg font-bold text-[var(--accent-ink)]">
                Profile
              </h2>
              <About className="text-lg leading-relaxed">{profile.about}</About>
            </section>
          )}
          {profile.sections.map((section) => (
            <section key={section.id} className={row}>
              <h2 className="text-lg font-bold text-[var(--accent-ink)]">
                {section.title}
              </h2>
              <SectionBody section={section} dates="right" />
            </section>
          ))}
          <ContactSection
            className={row}
            heading="text-lg font-bold text-[var(--accent-ink)]"
          >
            {contact}
          </ContactSection>
        </main>
        <Footer name={profile.name} className="border-t border-[#d5dae1] py-8" />
      </div>
    </div>
  );
}

function Headline({
  className,
  children,
}: {
  className: string;
  children: string;
}) {
  return children ? (
    <p className={cn("text-[#4c5768]", className)}>{children}</p>
  ) : null;
}

function About({ className, children }: { className: string; children: string }) {
  return children ? (
    <p className={cn("whitespace-pre-line", className)}>{children}</p>
  ) : null;
}

function Actions({
  profile,
  settings,
  portfolioId,
  className,
}: Omit<PortfolioSiteProps, "profile"> & {
  profile: PublicProfile;
  className?: string;
}) {
  const button =
    "rounded-md px-5 py-2.5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ink)]";
  const solid =
    "bg-[var(--button,var(--accent))] text-[var(--on-button,var(--on-accent))]";
  const link = "underline underline-offset-4 hover:decoration-2";

  if (
    !settings.showResume &&
    !settings.showContactForm &&
    profile.links.length === 0
  ) {
    return null;
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-x-5 gap-y-3", className)}>
      {settings.showResume && (
        <a
          href={portfolioId && `/api/portfolio/${portfolioId}/resume`}
          download
          className={cn(button, solid)}
        >
          Download CV
        </a>
      )}
      {settings.showContactForm && (
        <a href="#contact" className={settings.showResume ? link : cn(button, solid)}>
          Send a message
        </a>
      )}
      {profile.links.map(({ label, url }) => (
        <a
          key={label}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={link}
        >
          {label}
        </a>
      ))}
    </div>
  );
}

type DatePosition = "beside" | "below" | "right";

function SectionBody({
  section,
  dates,
  className,
  groupClassName = "leading-relaxed",
}: {
  section: CvSection;
  dates: DatePosition;
  className?: string;
  groupClassName?: string;
}) {
  return (
    <div className={cn("space-y-9", className)}>
      {section.entries?.map((entry, index) => (
        <Entry key={index} entry={entry} dates={dates} />
      ))}
      {section.groups?.map((group, index) => (
        <div key={index}>
          {group.label && (section.groups?.length ?? 0) > 1 && (
            <h3 className="mb-1 font-semibold">{group.label}</h3>
          )}
          <p className={groupClassName}>{group.items.join(", ")}</p>
        </div>
      ))}
    </div>
  );
}

function Entry({ entry, dates }: { entry: CvEntry; dates: DatePosition }) {
  const when = entry.dates ? (
    <p className="text-[#4c5768] tabular-nums">{entry.dates}</p>
  ) : null;

  const content = (
    <>
      <div
        className={
          dates === "right"
            ? "@3xl:flex @3xl:justify-between @3xl:gap-6"
            : undefined
        }
      >
        <div>
          <h3 className="text-lg leading-snug font-semibold">{entry.heading}</h3>
          {entry.detail && <p className="mt-0.5">{entry.detail}</p>}
        </div>
        {dates !== "beside" && <div className="mt-0.5 shrink-0">{when}</div>}
      </div>
      {entry.text && (
        <p className="mt-3 leading-relaxed whitespace-pre-line">{entry.text}</p>
      )}
      {entry.bullets.length > 0 && (
        <ul className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed marker:text-[var(--accent-ink)]">
          {entry.bullets.map((bullet, index) => (
            <li key={index}>{bullet}</li>
          ))}
        </ul>
      )}
    </>
  );

  return dates === "beside" ? (
    <div className="grid gap-x-8 gap-y-1 @xl:grid-cols-[10.5rem_minmax(0,1fr)]">
      {/* Kept even when empty, so projects line up with the jobs above. */}
      <div className="leading-7">{when}</div>
      <div>{content}</div>
    </div>
  ) : (
    <div>{content}</div>
  );
}

function ContactSection({
  className,
  heading,
  children,
}: {
  className?: string;
  heading: string;
  children: ReactNode;
}) {
  return children ? (
    <section id="contact" className={cn("scroll-mt-10", className)}>
      <h2 className={heading}>Contact</h2>
      {children}
    </section>
  ) : null;
}

function Footer({ name, className }: { name: string; className?: string }) {
  return (
    <footer
      className={cn(
        "flex flex-wrap justify-between gap-x-6 gap-y-2 text-sm text-[#4c5768]",
        className
      )}
    >
      <p>{name}</p>
      <p>
        Made with{" "}
        <a
          href={process.env.NEXT_PUBLIC_APP_URL}
          className="underline underline-offset-4"
        >
          CVCraft
        </a>
      </p>
    </footer>
  );
}

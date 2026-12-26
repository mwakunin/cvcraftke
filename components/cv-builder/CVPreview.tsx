// components/cv-builder/CVPreview.tsx
"use client";

import type { CSSProperties, ReactNode } from "react";
import { safeAccent, textOn } from "@/lib/colour";
import {
  buildCvDocument,
  type CvEntry,
  type CvSection,
  type CvSource,
} from "@/lib/cv-document";
import {
  getTemplate,
  PAGE,
  type SectionId,
  type TemplateDesign,
} from "@/lib/templates";
import type { PersonalInfo } from "@/lib/types/cv";
import { cn } from "@/lib/utils";
import { CV_FONTS } from "@/lib/cv-fonts";

/**
 * The CV on screen, drawn from the same content model and template catalog as
 * the PDF (lib/pdf/generator.tsx). A change to the look of one needs the same
 * change in the other.
 *
 * Everything is measured in PDF points scaled to the width of the container, so
 * the same component serves as a thumbnail, a side panel, or a full page. It is
 * one long sheet: where the pages break is only known in the PDF.
 */
interface CVPreviewProps {
  data: CvSource;
  className?: string;
}

const pt = (points: number) => `calc(var(--pt) * ${points})`;

const INK = "#1f2937";
const MUTED = "#4b5563";

const PLACEHOLDER: PersonalInfo = {
  fullName: "Your Name",
  email: "you@example.com",
  phone: "+254 700 000 000",
  location: "Nairobi, Kenya",
};

export function CVPreview({ data, className }: CVPreviewProps) {
  const { design } = getTemplate(data.templateId ?? undefined);
  const accent = safeAccent(data.accentColor);
  const onAccent = textOn(accent);
  const doc = buildCvDocument({
    ...data,
    personalInfo: withPlaceholders(data.personalInfo),
  });

  const sections = (ids: SectionId[], extra?: { ink?: string; narrow?: boolean }) =>
    ids.map((id) => {
      const section = doc.sections[id];
      return section ? (
        <Section
          key={id}
          section={section}
          design={design}
          accent={accent}
          {...extra}
        />
      ) : null;
    });

  const banner = design.header === "banner";
  const contactLines =
    design.header === "sidebar" ? [] : [doc.contacts, doc.links];

  const header = (
    <div
      style={{
        textAlign: design.header === "centered" ? "center" : "left",
        ...(banner && {
          background: accent,
          color: onAccent,
          padding: `${pt(28)} ${pt(PAGE.margin)}`,
        }),
      }}
    >
      <p
        style={{
          fontSize: pt(design.font === "Roboto Mono" ? 20 : 24),
          lineHeight: 1.25,
          fontWeight: 700,
          color: banner ? onAccent : accent,
        }}
      >
        {doc.name}
      </p>
      {doc.headline && (
        <p
          style={{
            fontSize: pt(design.fontSize + 2),
            fontWeight: 600,
            marginTop: pt(2),
            color: banner ? onAccent : MUTED,
          }}
        >
          {doc.headline}
        </p>
      )}
      {contactLines
        .filter((line) => line.length > 0)
        .map((line, index) => (
          <p
            key={index}
            style={{
              fontSize: pt(design.fontSize - 0.5),
              marginTop: index === 0 ? pt(5) : 0,
              color: banner ? onAccent : MUTED,
            }}
          >
            {line.join("  •  ")}
          </p>
        ))}
    </div>
  );

  const column: CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: pt(design.sectionSpacing),
    minWidth: 0,
  };
  const page: CSSProperties = {
    minHeight: pt(PAGE.height),
    fontFamily: CV_FONTS[design.font],
    fontSize: pt(design.fontSize),
    lineHeight: design.lineHeight,
    color: INK,
    background: "#ffffff",
    overflowWrap: "anywhere",
  };

  let body: ReactNode;

  if (design.layout === "sidebar") {
    body = (
      <div style={{ ...page, display: "flex" }}>
        <div
          style={{
            ...column,
            width: pt(PAGE.sidebar),
            flexShrink: 0,
            padding: `${pt(PAGE.margin)} ${pt(20)}`,
            background: accent,
            color: onAccent,
          }}
        >
          <div>
            <Heading design={design} colour={onAccent}>
              Contact
            </Heading>
            {[...doc.contacts, ...doc.links].map((line, index) => (
              <p key={index} style={{ marginBottom: pt(3) }}>
                {line}
              </p>
            ))}
          </div>
          {sections(design.side, { ink: onAccent, narrow: true })}
        </div>
        <div
          style={{
            ...column,
            flex: 1,
            padding: `${pt(PAGE.margin)} ${pt(32)} ${pt(PAGE.margin)} ${pt(28)}`,
          }}
        >
          {header}
          {sections(design.main)}
        </div>
      </div>
    );
  } else {
    const twoColumns = design.layout === "two-column";
    const content = twoColumns ? (
      <div style={{ display: "flex", gap: pt(24) }}>
        <div style={{ ...column, flex: 1 }}>{sections(design.main)}</div>
        <div style={{ ...column, width: pt(PAGE.side), flexShrink: 0 }}>
          {sections(design.side, { narrow: true })}
        </div>
      </div>
    ) : (
      sections(design.main)
    );

    body = banner ? (
      <div style={page}>
        {header}
        <div
          style={{
            padding: `${pt(design.sectionSpacing + 4)} ${pt(PAGE.margin)} ${pt(PAGE.margin)}`,
          }}
        >
          {content}
        </div>
      </div>
    ) : (
      <div style={{ ...page, ...column, padding: pt(PAGE.margin) }}>
        {header}
        {content}
      </div>
    );
  }

  return (
    <div
      data-cv-preview
      className={cn("overflow-hidden rounded-md border bg-white shadow-sm", className)}
      style={{ containerType: "inline-size" }}
    >
      <div style={{ "--pt": `calc(100cqw / ${PAGE.width})` } as CSSProperties}>
        {body}
      </div>
    </div>
  );
}

function Heading({
  design,
  colour,
  children,
}: {
  design: TemplateDesign;
  colour: string;
  children: ReactNode;
}) {
  const upper = design.headingCase === "upper";

  return (
    <p
      style={{
        fontSize: pt(design.fontSize + (upper ? 1 : 2)),
        lineHeight: 1.3,
        fontWeight: 700,
        color: colour,
        marginBottom: pt(6),
        ...(upper && {
          textTransform: "uppercase",
          letterSpacing: pt(design.header === "centered" ? 2 : 0.6),
        }),
        ...(design.heading === "underline" && {
          borderBottom: `${pt(1.5)} solid ${colour}`,
          paddingBottom: pt(3),
        }),
        ...(design.heading === "hairline" && {
          borderBottom: `max(0.5px, ${pt(0.5)}) solid ${colour}`,
          paddingBottom: pt(3),
        }),
        ...(design.heading === "bar" && {
          borderLeft: `${pt(3)} solid ${colour}`,
          paddingLeft: pt(7),
        }),
      }}
    >
      {children}
    </p>
  );
}

function Section({
  section,
  design,
  accent,
  ink,
  narrow = false,
}: {
  section: CvSection;
  design: TemplateDesign;
  accent: string;
  ink?: string;
  narrow?: boolean;
}) {
  return (
    <div>
      <Heading design={design} colour={ink ?? accent}>
        {section.title}
      </Heading>

      {section.text && <p>{section.text}</p>}

      {section.entries && (
        <div style={{ display: "flex", flexDirection: "column", gap: pt(9) }}>
          {section.entries.map((entry, index) => (
            <Entry
              key={index}
              entry={entry}
              design={design}
              ink={ink}
              narrow={narrow}
            />
          ))}
        </div>
      )}

      {section.groups && (
        <div style={{ display: "flex", flexDirection: "column", gap: pt(5) }}>
          {section.groups.map((group, index) =>
            design.skills === "text" ? (
              <p key={index}>
                {group.label && (
                  <span style={{ fontWeight: 600 }}>{group.label}: </span>
                )}
                {group.items.join(", ")}
              </p>
            ) : (
              <div key={index}>
                {group.label && (
                  <p style={{ fontWeight: 600 }}>{group.label}</p>
                )}
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: pt(4),
                    marginTop: pt(3),
                  }}
                >
                  {group.items.map((item, i) => (
                    <span
                      key={i}
                      style={{
                        border: `max(0.5px, ${pt(0.75)}) solid ${ink ?? accent}`,
                        borderRadius: pt(4),
                        padding: `${pt(2.5)} ${pt(6)}`,
                        fontSize: pt(design.fontSize - 1),
                        lineHeight: 1.2,
                      }}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}

function Entry({
  entry,
  design,
  ink,
  narrow,
}: {
  entry: CvEntry;
  design: TemplateDesign;
  ink?: string;
  narrow: boolean;
}) {
  const inMargin = design.dates === "margin" && !narrow;
  const muted = ink ?? MUTED;

  const dates = entry.dates && (
    <p
      style={{
        color: muted,
        fontSize: pt(design.fontSize - 1),
        whiteSpace: narrow || inMargin ? "normal" : "nowrap",
      }}
    >
      {entry.dates}
    </p>
  );

  const content = (
    <>
      <div
        style={
          narrow || inMargin
            ? undefined
            : { display: "flex", justifyContent: "space-between", gap: pt(8) }
        }
      >
        <div style={{ minWidth: 0 }}>
          <p style={{ fontWeight: 600, fontSize: pt(design.fontSize + 1) }}>
            {entry.heading}
          </p>
          {entry.detail && <p style={{ color: muted }}>{entry.detail}</p>}
        </div>
        {!inMargin && dates}
      </div>
      {entry.text && (
        <p style={{ marginTop: pt(2), whiteSpace: "pre-line" }}>{entry.text}</p>
      )}
      {entry.bullets.length > 0 && (
        <ul>
          {entry.bullets.map((bullet, index) => (
            <li key={index} style={{ display: "flex", marginTop: pt(2) }}>
              <span aria-hidden style={{ width: pt(11), flexShrink: 0 }}>
                •
              </span>
              <span style={{ minWidth: 0 }}>{bullet}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );

  if (!inMargin) return <div>{content}</div>;

  return (
    <div style={{ display: "flex" }}>
      <div
        style={{
          width: pt(PAGE.dates),
          flexShrink: 0,
          paddingRight: pt(10),
          paddingTop: pt(1),
        }}
      >
        {dates}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>{content}</div>
    </div>
  );
}

/** Until there is a name, show what a filled-in header will look like. */
function withPlaceholders(info: CvSource["personalInfo"]): PersonalInfo {
  if (info?.fullName) return info;

  return {
    ...info,
    fullName: PLACEHOLDER.fullName,
    email: info?.email || PLACEHOLDER.email,
    phone: info?.phone || PLACEHOLDER.phone,
    location: info?.location || PLACEHOLDER.location,
  };
}

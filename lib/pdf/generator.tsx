// lib/pdf/generator.tsx
import path from "node:path";
import type { ReactNode } from "react";
import {
  Document,
  Font,
  Page,
  StyleSheet,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";
import { safeAccent, textOn } from "@/lib/colour";
import {
  buildCvDocument,
  type CvDocument,
  type CvEntry,
  type CvSection,
  type CvSource,
} from "@/lib/cv-document";
import {
  getTemplate,
  PAGE,
  type CvFont,
  type TemplateDesign,
} from "@/lib/templates";

// ---------------------------------------------------------------------------
// Fonts
// ---------------------------------------------------------------------------

/**
 * Bundled rather than fetched, so a download doesn't depend on a font server.
 *
 * Each family comes in two files. The `latin-ext` one matters here: it has the
 * ĩ and ũ of Gĩkũyũ and Kĩkamba names, which the font this used to fetch did
 * not, so "Wanjirũ" was printed as "Wanjiri". react-pdf looks through the
 * families in order for each character.
 *
 * next.config.ts lists this folder in `outputFileTracingIncludes`; without that
 * the files are missing from a serverless deployment.
 */
const FONT_FILES: Record<CvFont, string> = {
  Inter: "inter",
  Poppins: "poppins",
  "Roboto Mono": "roboto-mono",
  Gelasio: "gelasio",
};

const extended = (font: CvFont) => `${font} Extended`;

for (const [family, file] of Object.entries(FONT_FILES) as [CvFont, string][]) {
  for (const [name, subset] of [
    [family, "latin"],
    [extended(family), "latin-ext"],
  ]) {
    Font.register({
      family: name,
      fonts: [400, 600, 700].map((fontWeight) => ({
        fontWeight,
        src: path.join(
          process.cwd(),
          "lib/pdf/fonts",
          `${file}-${subset}-${fontWeight}-normal.woff`
        ),
      })),
    });
  }
}

/**
 * Never hyphenate: "manage-ment" across two lines is a different word to a
 * parser matching keywords. Only text too long for a narrow column, such as a
 * URL, may break, and then without adding a hyphen that isn't in the address.
 */
const LONGEST_UNBROKEN = 22;

Font.registerHyphenationCallback((word) => {
  if (word.length <= LONGEST_UNBROKEN) return [word];
  return (word.match(/.{1,8}/gu) ?? [word]).map((string) => ({
    string,
    hyphen: null,
  }));
});

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const INK = "#1f2937";
const MUTED = "#4b5563";

function createStyles(design: TemplateDesign, accent: string) {
  const { fontSize, lineHeight, sectionSpacing } = design;

  return StyleSheet.create({
    page: {
      paddingVertical: PAGE.margin,
      paddingHorizontal: design.layout === "sidebar" ? 0 : PAGE.margin,
      fontFamily: [design.font, extended(design.font)],
      fontSize,
      lineHeight,
      color: INK,
    },

    // Header
    header: {
      alignItems: design.header === "centered" ? "center" : "flex-start",
    },
    banner: {
      backgroundColor: accent,
      // Bleeds to the page edges.
      marginTop: -PAGE.margin,
      marginHorizontal: -PAGE.margin,
      paddingVertical: 28,
      paddingHorizontal: PAGE.margin,
      marginBottom: 4,
    },
    name: {
      fontSize: design.font === "Roboto Mono" ? 20 : 24,
      lineHeight: 1.25,
      fontWeight: 700,
      color: accent,
    },
    headline: {
      fontSize: fontSize + 2,
      fontWeight: 600,
      color: MUTED,
      marginTop: 2,
    },
    contacts: {
      color: MUTED,
      fontSize: fontSize - 0.5,
      marginTop: 5,
    },

    // Columns
    columns: { flexDirection: "row", marginTop: sectionSpacing },
    main: { flex: 1 },
    side: { width: PAGE.side, marginLeft: 24 },
    // The coloured strip is drawn separately so it runs the full height of
    // every page; the column's own content may stop half-way down.
    sidebarStrip: {
      position: "absolute",
      top: 0,
      bottom: 0,
      left: 0,
      width: PAGE.sidebar,
      backgroundColor: accent,
    },
    // Reversed so that the name comes first in the file, where parsers look
    // for it, while the sidebar still sits on the left.
    sidebarColumns: { flexDirection: "row-reverse" },
    sidebar: { width: PAGE.sidebar, paddingHorizontal: 20 },
    sidebarMain: { flex: 1, paddingLeft: 28, paddingRight: 32 },

    // Sections
    heading: {
      fontSize: fontSize + 2,
      lineHeight: 1.3,
      fontWeight: 700,
      color: accent,
      marginBottom: 6,
      ...(design.headingCase === "upper" && {
        textTransform: "uppercase" as const,
        fontSize: fontSize + 1,
        letterSpacing: design.header === "centered" ? 2 : 0.6,
      }),
      ...(design.heading === "underline" && {
        borderBottomWidth: 1.5,
        borderBottomColor: accent,
        paddingBottom: 3,
      }),
      ...(design.heading === "hairline" && {
        borderBottomWidth: 0.5,
        borderBottomColor: accent,
        paddingBottom: 3,
      }),
      ...(design.heading === "bar" && {
        borderLeftWidth: 3,
        borderLeftColor: accent,
        paddingLeft: 7,
      }),
    },

    // Entries
    entryTop: { flexDirection: "row", justifyContent: "space-between" },
    // Only beside the dates. In a column, `flex: 1` would give the title no
    // height and the lines below would print on top of it.
    entryTitleInRow: { flex: 1, paddingRight: 8 },
    entryHeading: { fontWeight: 600, fontSize: fontSize + 1 },
    entryDetail: { color: MUTED },
    dates: { color: MUTED, fontSize: fontSize - 1 },
    marginDates: { width: PAGE.dates, paddingRight: 10, paddingTop: 1 },
    entryText: { marginTop: 2 },
    bullet: { flexDirection: "row", marginTop: 2 },
    bulletMark: { width: 11 },
    bulletText: { flex: 1 },

    // Skills
    groupLabel: { fontWeight: 600 },
    chips: { flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 3 },
    chip: {
      borderWidth: 0.75,
      borderColor: accent,
      borderRadius: 4,
      paddingHorizontal: 6,
      paddingTop: 3,
      paddingBottom: 2,
      fontSize: fontSize - 1,
      lineHeight: 1.2,
    },

    // Free-plan watermark. `fixed` repeats it on every page; the low opacity
    // keeps the CV readable while still marking it.
    watermark: {
      position: "absolute",
      top: "45%",
      left: 0,
      right: 0,
      textAlign: "center",
      fontSize: 52,
      lineHeight: 1.2,
      fontWeight: 700,
      color: "#000000",
      opacity: 0.08,
      transform: "rotate(-30deg)",
    },
  });
}

type Styles = ReturnType<typeof createStyles>;

// ---------------------------------------------------------------------------
// Pieces
// ---------------------------------------------------------------------------

interface PieceProps {
  design: TemplateDesign;
  styles: Styles;
  /** Set inside a coloured block, where the usual colours would not show. */
  ink?: string;
}

/**
 * Longest text kept in one piece with its heading. Anything longer may run over
 * a page break, since a block that can't break has to fit on one page.
 */
const KEEP_TOGETHER = 600;

/** A line of its own takes the same room however short it is. */
const isLong = (text: string) =>
  text.length > KEEP_TOGETHER || text.split("\n").length > 12;

/** Skills drawn as chips in one piece: about a third of a narrow column. */
const CHIPS_TOGETHER = 30;

const ENTRY_GAP = 9;
const GROUP_GAP = 5;

/**
 * A piece of the CV that moves to the next page whole.
 *
 * Every one of these, and every bullet, must end up a direct child of its
 * column — hence the fragments below, rather than a View per section. Two
 * react-pdf rules make nesting go wrong:
 *
 * - When nothing in the first child of a nested View fits, it assumes the page
 *   is empty and squashes the child in, so lines print on top of each other.
 * - It counts a bottom margin as part of the block, so one that fits but whose
 *   margin doesn't is sent to the next page. Space goes above, not below.
 */
function Block({
  space,
  indent = 0,
  ink,
  children,
}: {
  space: number;
  indent?: number;
  ink?: string;
  children: ReactNode;
}) {
  return (
    <View
      wrap={false}
      style={{
        marginTop: space,
        paddingLeft: indent,
        ...(ink && { color: ink }),
      }}
    >
      {children}
    </View>
  );
}

/**
 * One job, degree, project or certificate.
 *
 * `lead` is the section heading, drawn in the first entry's block so that it
 * can't be left alone at the foot of a page. Narrow columns stack the dates
 * under the title instead of beside it.
 */
function Entry({
  entry,
  design,
  styles,
  ink,
  narrow,
  space,
  lead,
}: PieceProps & {
  entry: CvEntry;
  narrow: boolean;
  space: number;
  lead: ReactNode;
}) {
  const tint = ink ? { color: ink } : {};
  const datesInMargin = design.dates === "margin" && !narrow;
  const datesBeside = !datesInMargin && !narrow;
  const indent = datesInMargin ? PAGE.dates : 0;
  const longText = isLong(entry.text);

  const dates = entry.dates ? (
    <Text style={[styles.dates, tint]}>{entry.dates}</Text>
  ) : null;
  const drawBullet = (bullet: string) => (
    <View style={styles.bullet}>
      <Text style={styles.bulletMark}>•</Text>
      <Text style={styles.bulletText}>{bullet}</Text>
    </View>
  );
  // The title takes its first bullet with it, unless there is text to go first.
  const [first] = entry.bullets;
  const held = first && !entry.text && !isLong(first) ? 1 : 0;

  const opening = (
    <>
      <View style={datesBeside ? styles.entryTop : {}}>
        <View style={datesBeside ? styles.entryTitleInRow : {}}>
          <Text style={[styles.entryHeading, tint]}>{entry.heading}</Text>
          {entry.detail ? (
            <Text style={[styles.entryDetail, tint]}>{entry.detail}</Text>
          ) : null}
        </View>
        {datesInMargin ? null : dates}
      </View>
      {entry.text && !longText ? (
        <Text style={styles.entryText}>{entry.text}</Text>
      ) : null}
      {held ? drawBullet(first) : null}
    </>
  );

  return (
    <>
      <Block space={space} ink={ink}>
        {lead}
        {datesInMargin ? (
          <View style={{ flexDirection: "row" }}>
            <View style={styles.marginDates}>{dates}</View>
            <View style={{ flex: 1 }}>{opening}</View>
          </View>
        ) : (
          opening
        )}
      </Block>
      {longText ? (
        <Text style={[styles.entryText, tint, { marginLeft: indent }]}>
          {entry.text}
        </Text>
      ) : null}
      {entry.bullets.slice(held).map((bullet, index) =>
        isLong(bullet) ? (
          <Text key={index} style={[styles.entryText, tint, { marginLeft: indent }]}>
            •  {bullet}
          </Text>
        ) : (
          <Block key={index} space={0} indent={indent} ink={ink}>
            {drawBullet(bullet)}
          </Block>
        )
      )}
    </>
  );
}

/** `lead` is the section heading, kept with the start of the first group. */
function SkillGroup({
  group,
  design,
  styles,
  ink,
  space,
  lead,
}: PieceProps & {
  group: { label: string; items: string[] };
  space: number;
  lead: ReactNode;
}) {
  const tint = ink ? { color: ink, borderColor: ink } : {};

  if (design.skills === "text") {
    const items = group.items.join(", ");
    const text = (
      <Text style={tint}>
        {group.label ? (
          <Text style={styles.groupLabel}>{group.label}: </Text>
        ) : null}
        {items}
      </Text>
    );
    return isLong(items) ? (
      <>
        <Block space={space} ink={ink}>
          {lead}
        </Block>
        {text}
      </>
    ) : (
      <Block space={space} ink={ink}>
        {lead}
        {text}
      </Block>
    );
  }

  const pieces = Array.from(
    { length: Math.ceil(group.items.length / CHIPS_TOGETHER) },
    (_, index) =>
      group.items.slice(index * CHIPS_TOGETHER, (index + 1) * CHIPS_TOGETHER)
  );

  return pieces.map((items, piece) => (
    <Block key={piece} space={piece === 0 ? space : 1} ink={ink}>
      {piece === 0 ? lead : null}
      {piece === 0 && group.label ? (
        <Text style={[styles.groupLabel, tint]}>{group.label}</Text>
      ) : null}
      <View style={styles.chips}>
        {items.map((item, index) => (
          <Text key={index} style={[styles.chip, tint]}>
            {item}
          </Text>
        ))}
      </View>
    </Block>
  ));
}

function Section({
  section,
  space,
  narrow = false,
  ...shared
}: PieceProps & { section: CvSection; space: number; narrow?: boolean }) {
  const { styles, ink } = shared;
  const { text, entries = [], groups = [] } = section;

  const heading = (
    <Text style={[styles.heading, ink ? { color: ink, borderColor: ink } : {}]}>
      {section.title}
    </Text>
  );

  return (
    <>
      {text ? (
        <View
          wrap={isLong(text)}
          style={{ marginTop: space }}
        >
          {heading}
          <Text>{text}</Text>
        </View>
      ) : null}

      {entries.map((entry, index) => (
        <Entry
          key={index}
          entry={entry}
          narrow={narrow}
          space={index === 0 ? space : ENTRY_GAP}
          lead={index === 0 ? heading : null}
          {...shared}
        />
      ))}

      {groups.map((group, index) => (
        <SkillGroup
          key={index}
          group={group}
          space={index === 0 ? space : GROUP_GAP}
          lead={index === 0 ? heading : null}
          {...shared}
        />
      ))}
    </>
  );
}

/** `atTop` when nothing is above in this column, so no space is needed. */
function Sections({
  ids,
  doc,
  atTop = false,
  ...rest
}: PieceProps & {
  ids: TemplateDesign["main"];
  doc: CvDocument;
  atTop?: boolean;
  narrow?: boolean;
}) {
  return ids
    .map((id) => doc.sections[id])
    .filter((section) => section !== undefined)
    .map((section, index) => (
      <Section
        key={section.id}
        section={section}
        space={atTop && index === 0 ? 0 : rest.design.sectionSpacing}
        {...rest}
      />
    ));
}

function Header({
  doc,
  design,
  styles,
  ink,
}: PieceProps & { doc: CvDocument }) {
  const tint = ink ? { color: ink } : {};
  // In the sidebar layout, contacts are listed in the sidebar instead.
  const lines =
    design.header === "sidebar"
      ? []
      : [doc.contacts.join("  •  "), doc.links.join("  •  ")];

  return (
    <View style={design.header === "banner" ? styles.banner : styles.header}>
      <Text style={[styles.name, tint]}>{doc.name}</Text>
      {doc.headline ? (
        <Text style={[styles.headline, tint]}>{doc.headline}</Text>
      ) : null}
      {lines.filter(Boolean).map((line, index) => (
        <Text
          key={index}
          style={[styles.contacts, tint, index > 0 ? { marginTop: 0 } : {}]}
        >
          {line}
        </Text>
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Document
// ---------------------------------------------------------------------------

export interface GenerateCVPDFOptions {
  /** When set, stamps this text across every page. Used for the free plan. */
  watermark?: string;
}

/** Draws the CV in the template it was saved with. */
export async function generateCVPDF(
  data: CvSource,
  options: GenerateCVPDFOptions = {}
): Promise<Buffer> {
  const { design } = getTemplate(data.templateId ?? undefined);
  const accent = safeAccent(data.accentColor);
  const styles = createStyles(design, accent);
  const doc = buildCvDocument(data);
  const shared = { doc, design, styles };
  const onAccent = textOn(accent);

  return renderToBuffer(
    <Document title={doc.name} author={doc.name}>
      <Page size="A4" style={styles.page}>
        {design.layout === "sidebar" && (
          <View style={styles.sidebarStrip} fixed />
        )}

        {design.layout === "single-column" && (
          <>
            <Header {...shared} />
            <Sections ids={design.main} {...shared} />
          </>
        )}

        {design.layout === "two-column" && (
          <>
            <Header
              {...shared}
              ink={design.header === "banner" ? onAccent : undefined}
            />
            <View style={styles.columns}>
              <View style={styles.main}>
                <Sections ids={design.main} {...shared} atTop />
              </View>
              <View style={styles.side}>
                <Sections ids={design.side} {...shared} atTop narrow />
              </View>
            </View>
          </>
        )}

        {design.layout === "sidebar" && (
          <View style={styles.sidebarColumns}>
            <View style={styles.sidebarMain}>
              <Header {...shared} />
              <Sections ids={design.main} {...shared} />
            </View>
            <View style={styles.sidebar}>
              <View>
                <Text
                  style={[
                    styles.heading,
                    { color: onAccent, borderColor: onAccent },
                  ]}
                >
                  Contact
                </Text>
                {[...doc.contacts, ...doc.links].map((line, index) => (
                  <Text
                    key={index}
                    style={{ color: onAccent, marginBottom: 3 }}
                  >
                    {line}
                  </Text>
                ))}
              </View>
              <Sections ids={design.side} {...shared} ink={onAccent} narrow />
            </View>
          </View>
        )}

        {/* Last, so it is drawn over coloured blocks too. */}
        {options.watermark && (
          <Text style={styles.watermark} fixed>
            {options.watermark}
          </Text>
        )}
      </Page>
    </Document>
  );
}

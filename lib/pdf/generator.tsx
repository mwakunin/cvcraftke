// lib/pdf/generator.ts
import { Document, Page, Text, View, StyleSheet, Font, pdf } from "@react-pdf/renderer";
import type { cvs } from "@/lib/db/schema";

/**
 * The stored CV row, which is what every caller actually has. This used to be
 * typed as `CVFormData` and every call site passed `cv as any` — the two shapes
 * differ on nullability. The renderer already guards each optional field, so
 * the row type is the honest signature.
 */
type CVDocumentData = typeof cvs.$inferSelect;

// Register fonts (optional - for better typography)
Font.register({
  family: "Inter",
  fonts: [
    { src: "https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff2" },
    { src: "https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuGKYAZ9hiA.woff2", fontWeight: 600 },
    { src: "https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuFuYAZ9hiA.woff2", fontWeight: 700 },
  ],
});

const createStyles = (accentColor: string) =>
  StyleSheet.create({
    page: {
      padding: 40,
      fontFamily: "Inter",
      fontSize: 11,
      lineHeight: 1.5,
    },
    header: {
      marginBottom: 20,
    },
    name: {
      fontSize: 24,
      fontWeight: 700,
      color: accentColor,
      marginBottom: 8,
    },
    contactInfo: {
      fontSize: 10,
      color: "#666",
      marginBottom: 4,
    },
    section: {
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: 13,
      fontWeight: 700,
      color: accentColor,
      marginBottom: 8,
      textTransform: "uppercase",
      borderBottom: `2px solid ${accentColor}`,
      paddingBottom: 4,
    },
    jobHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 4,
    },
    jobTitle: {
      fontSize: 12,
      fontWeight: 600,
    },
    company: {
      fontSize: 10,
      color: "#666",
      marginBottom: 4,
    },
    date: {
      fontSize: 9,
      color: "#999",
    },
    bulletPoint: {
      flexDirection: "row",
      marginBottom: 4,
      paddingLeft: 12,
    },
    bullet: {
      width: 4,
      marginRight: 8,
      marginTop: 4,
    },
    bulletText: {
      flex: 1,
      fontSize: 10,
      lineHeight: 1.4,
    },
    skillsContainer: {
      marginBottom: 8,
    },
    skillLabel: {
      fontSize: 10,
      fontWeight: 600,
      marginBottom: 4,
    },
    skillText: {
      fontSize: 10,
      color: "#444",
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
      fontWeight: 700,
      color: "#000000",
      opacity: 0.08,
      transform: "rotate(-30deg)",
    },
  });

export interface GenerateCVPDFOptions {
  /** When set, stamps this text across every page. Used for the free plan. */
  watermark?: string;
}

export async function generateCVPDF(
  data: CVDocumentData,
  options: GenerateCVPDFOptions = {}
): Promise<Buffer> {
  const styles = createStyles(data.accentColor);

  const CVDocument = (
    <Document>
      <Page size="A4" style={styles.page}>
        {options.watermark && (
          <Text style={styles.watermark} fixed>
            {options.watermark}
          </Text>
        )}
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{data.personalInfo.fullName}</Text>
          <Text style={styles.contactInfo}>{data.personalInfo.email}</Text>
          <Text style={styles.contactInfo}>{data.personalInfo.phone}</Text>
          <Text style={styles.contactInfo}>{data.personalInfo.location}</Text>
          {data.personalInfo.linkedIn && (
            <Text style={styles.contactInfo}>{data.personalInfo.linkedIn}</Text>
          )}
        </View>

        {/* Professional Summary */}
        {data.summary && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={{ fontSize: 10, lineHeight: 1.5 }}>{data.summary}</Text>
          </View>
        )}

        {/* Work Experience */}
        {data.experience && data.experience.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Work Experience</Text>
            {data.experience.map((exp) => (
              <View key={exp.id} style={{ marginBottom: 12 }}>
                <View style={styles.jobHeader}>
                  <View>
                    <Text style={styles.jobTitle}>{exp.position}</Text>
                    <Text style={styles.company}>
                      {exp.company}
                      {exp.location && ` • ${exp.location}`}
                    </Text>
                  </View>
                  <Text style={styles.date}>
                    {formatDate(exp.startDate)} -{" "}
                    {exp.current ? "Present" : formatDate(exp.endDate)}
                  </Text>
                </View>

                {exp.achievements && exp.achievements.length > 0 && (
                  <View>
                    {exp.achievements.map((achievement, i) => (
                      <View key={i} style={styles.bulletPoint}>
                        <Text style={styles.bullet}>•</Text>
                        <Text style={styles.bulletText}>{achievement}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Education */}
        {data.education && data.education.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
            {data.education.map((edu) => (
              <View key={edu.id} style={{ marginBottom: 8 }}>
                <View style={styles.jobHeader}>
                  <View>
                    <Text style={styles.jobTitle}>
                      {edu.degree} in {edu.field}
                    </Text>
                    <Text style={styles.company}>
                      {edu.institution}
                      {edu.location && ` • ${edu.location}`}
                    </Text>
                    {edu.grade && (
                      <Text style={{ fontSize: 9, color: "#888" }}>{edu.grade}</Text>
                    )}
                  </View>
                  <Text style={styles.date}>
                    {edu.startDate} - {edu.endDate || "Present"}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Skills */}
        {data.skills &&
          (data.skills.technical?.length || data.skills.soft?.length) && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Skills</Text>
              {data.skills.technical && data.skills.technical.length > 0 && (
                <View style={styles.skillsContainer}>
                  <Text style={styles.skillLabel}>Technical Skills:</Text>
                  <Text style={styles.skillText}>
                    {data.skills.technical.join(", ")}
                  </Text>
                </View>
              )}
              {data.skills.soft && data.skills.soft.length > 0 && (
                <View style={styles.skillsContainer}>
                  <Text style={styles.skillLabel}>Soft Skills:</Text>
                  <Text style={styles.skillText}>
                    {data.skills.soft.join(", ")}
                  </Text>
                </View>
              )}
              {data.skills.languages && data.skills.languages.length > 0 && (
                <View style={styles.skillsContainer}>
                  <Text style={styles.skillLabel}>Languages:</Text>
                  <Text style={styles.skillText}>
                    {data.skills.languages
                      .map((lang) => `${lang.language} (${lang.proficiency})`)
                      .join(", ")}
                  </Text>
                </View>
              )}
            </View>
          )}
      </Page>
    </Document>
  );

  const blob = await pdf(CVDocument).toBlob();
  const buffer = await blob.arrayBuffer();
  return Buffer.from(buffer);
}

function formatDate(date?: string): string {
  if (!date) return "";
  try {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  } catch {
    return date;
  }
}

import {
  Document,
  Page,
  StyleSheet,
  Text,
  renderToBuffer,
} from "@react-pdf/renderer";
import { fontStack } from "./register-fonts";

const styles = StyleSheet.create({
  page: {
    paddingVertical: 64,
    paddingHorizontal: 68,
    fontFamily: fontStack("Inter"),
    fontSize: 10.5,
    lineHeight: 1.5,
    color: "#1f2937",
  },
  paragraph: { marginBottom: 11 },
});

/** The letter exactly as it was edited: a blank line starts a new paragraph. */
export function generateLetterPDF(
  content: string,
  title: string
): Promise<Buffer> {
  const paragraphs = content.split(/\n\s*\n/).filter((text) => text.trim());

  return renderToBuffer(
    <Document title={title}>
      <Page size="A4" style={styles.page}>
        {paragraphs.map((text, index) => (
          <Text key={index} style={styles.paragraph}>
            {text.trim()}
          </Text>
        ))}
      </Page>
    </Document>
  );
}

import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { V5ProposalTemplate } from "@/store/templateStore";

const styles = StyleSheet.create({
  page: {
    padding: 50,
    fontFamily: "Helvetica",
    fontSize: 11,
    color: "#1a1a1a",
    lineHeight: 1.6,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 24,
    color: "#1a1a1a",
  },
  line: {
    marginBottom: 6,
    flexWrap: "wrap",
  },
  highlight: {
    backgroundColor: "#fef3c7",
    fontWeight: "bold",
  },
  empty: {
    color: "#dc2626",
    textDecoration: "underline",
  },
});

interface FillPDFDocumentProps {
  template: V5ProposalTemplate;
  values: Record<string, string>;
  lineBlocks: { index: number; content: string }[];
}

function applyValues(
  text: string,
  template: V5ProposalTemplate,
  values: Record<string, string>
): { segments: { text: string; type: "normal" | "filled" | "empty" }[] } {
  const fields = template.fields || [];
  let remaining = text;
  const segments: { text: string; type: "normal" | "filled" | "empty" }[] = [];

  // Sort fields by position in text to process in order
  const sorted = [...fields].sort((a, b) => {
    const ia = remaining.indexOf(a.originalText);
    const ib = remaining.indexOf(b.originalText);
    return (ia === -1 ? 99999 : ia) - (ib === -1 ? 99999 : ib);
  });

  for (const field of sorted) {
    const idx = remaining.indexOf(field.originalText);
    if (idx === -1) continue;

    if (idx > 0) {
      segments.push({ text: remaining.slice(0, idx), type: "normal" });
    }

    const val = values[field.id];
    if (val) {
      segments.push({ text: val, type: "filled" });
    } else {
      segments.push({ text: field.originalText, type: "empty" });
    }

    remaining = remaining.slice(idx + field.originalText.length);
  }

  if (remaining) segments.push({ text: remaining, type: "normal" });
  return { segments };
}

export default function FillPDFDocument({ template, values, lineBlocks }: FillPDFDocumentProps) {
  const primaryColor = template.visualIdentity.primaryColor || "#1a1a1a";

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={[styles.title, { borderBottomWidth: 2, borderBottomColor: primaryColor, paddingBottom: 8 }]}>
          <Text>{template.name}</Text>
        </View>

        {lineBlocks.map((block) => {
          const { segments } = applyValues(block.content, template, values);
          return (
            <View key={block.index} style={styles.line}>
              {segments.map((seg, i) => (
                <Text
                  key={i}
                  style={
                    seg.type === "filled"
                      ? styles.highlight
                      : seg.type === "empty"
                      ? styles.empty
                      : undefined
                  }
                >
                  {seg.text}
                </Text>
              ))}
            </View>
          );
        })}
      </Page>
    </Document>
  );
}

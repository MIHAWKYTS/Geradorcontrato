import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { OrcamentoData, MASTER, calcTotal } from "./OrcamentoForm";

const TEAL = MASTER.teal;
const DARK = "#1a1a1a";
const GRAY = "#666666";
const LIGHT_GRAY = "#f5f5f5";
const BORDER = "#e0e0e0";

const styles = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 10, color: DARK, backgroundColor: "#ffffff" },

  // Header
  header: { backgroundColor: TEAL, paddingHorizontal: 32, paddingVertical: 20 },
  headerCompany: { fontSize: 18, fontFamily: "Helvetica-Bold", color: "#ffffff", marginBottom: 4 },
  headerPhone: { fontSize: 11, color: "#e0ffff" },

  // Title block
  titleBlock: { paddingHorizontal: 32, paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: BORDER },
  titleLabel: { fontSize: 22, fontFamily: "Helvetica-Bold", color: DARK, marginBottom: 4 },
  titleNumber: { fontSize: 13, color: TEAL, fontFamily: "Helvetica-Bold" },

  // Section
  section: { paddingHorizontal: 32, paddingTop: 18, paddingBottom: 4 },
  sectionTitle: { fontSize: 11, fontFamily: "Helvetica-Bold", color: DARK, marginBottom: 8, flexDirection: "row", alignItems: "center" },
  sectionIcon: { color: TEAL, marginRight: 6, fontSize: 11 },
  bodyText: { fontSize: 10, color: GRAY, lineHeight: 1.5 },

  // Bullets
  bullet: { flexDirection: "row", marginBottom: 4 },
  bulletDot: { width: 12, color: TEAL, fontSize: 10 },
  bulletText: { flex: 1, fontSize: 10, color: GRAY, lineHeight: 1.4 },

  // Table
  tableHeader: { flexDirection: "row", backgroundColor: LIGHT_GRAY, borderTopWidth: 1, borderBottomWidth: 1, borderColor: BORDER, paddingVertical: 6, paddingHorizontal: 8 },
  tableRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: BORDER, paddingVertical: 6, paddingHorizontal: 8 },
  tableColDesc: { flex: 3, fontSize: 9 },
  tableColQtd: { width: 40, textAlign: "center", fontSize: 9 },
  tableColUnit: { width: 70, textAlign: "right", fontSize: 9 },
  tableColTotal: { width: 70, textAlign: "right", fontSize: 9 },
  tableHeaderText: { fontFamily: "Helvetica-Bold", fontSize: 9, color: DARK },
  totalRow: { flexDirection: "row", justifyContent: "flex-end", paddingHorizontal: 8, paddingTop: 8 },
  totalLabel: { fontFamily: "Helvetica-Bold", fontSize: 11, color: DARK, marginRight: 8 },
  totalValue: { fontFamily: "Helvetica-Bold", fontSize: 11, color: TEAL, width: 70, textAlign: "right" },

  // Payment
  paymentRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 32, paddingTop: 6 },
  paymentItem: { flexDirection: "row", alignItems: "center", marginRight: 16 },
  checkbox: { width: 12, height: 12, borderWidth: 1, borderColor: GRAY, marginRight: 5, alignItems: "center", justifyContent: "center" },
  checkboxChecked: { width: 12, height: 12, borderWidth: 1, borderColor: TEAL, backgroundColor: TEAL, marginRight: 5, alignItems: "center", justifyContent: "center" },
  checkMark: { color: "#ffffff", fontSize: 8, fontFamily: "Helvetica-Bold" },
  paymentLabel: { fontSize: 10, color: GRAY },

  // Signatures page
  sigPage: { paddingHorizontal: 32, paddingTop: 60 },
  sigRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 80 },
  sigBlock: { width: "42%" },
  sigLine: { borderBottomWidth: 1, borderBottomColor: DARK, marginBottom: 6 },
  sigName: { fontSize: 10, color: DARK, fontFamily: "Helvetica-Bold", textAlign: "center" },
  sigRole: { fontSize: 9, color: GRAY, textAlign: "center", marginTop: 2 },
  sigFooter: { marginTop: 60, textAlign: "center", fontSize: 9, color: GRAY },
});

function formatBRL(v: number) {
  return "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function SectionTitle({ icon, title }: { icon: string; title: string }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={styles.sectionIcon}>{icon}</Text>
      <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 11, color: DARK }}>{title}</Text>
    </View>
  );
}

interface Props {
  data: OrcamentoData;
}

export default function OrcamentoPDF({ data }: Props) {
  const total = calcTotal(data.itens);

  return (
    <Document>
      {/* ── Página 1: Conteúdo ─────────────────────────────────────────────────── */}
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerCompany}>{MASTER.empresa}</Text>
          <Text style={styles.headerPhone}>{MASTER.telefone}</Text>
        </View>

        {/* Title block */}
        <View style={styles.titleBlock}>
          <Text style={styles.titleLabel}>Orçamento</Text>
          <Text style={styles.titleNumber}>{data.numero}</Text>
        </View>

        {/* Relatório Inicial */}
        {data.relatorio ? (
          <View style={styles.section}>
            <SectionTitle icon=">" title="Relatório Inicial" />
            <Text style={styles.bodyText}>{data.relatorio}</Text>
          </View>
        ) : null}

        {/* Atividades */}
        {data.atividades.filter(Boolean).length > 0 ? (
          <View style={styles.section}>
            <SectionTitle icon=">" title="Descrição das Atividades" />
            {data.atividades.filter(Boolean).map((ativ, i) => (
              <View key={i} style={styles.bullet}>
                <Text style={styles.bulletDot}>•</Text>
                <Text style={styles.bulletText}>{ativ}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* Tabela de Preços */}
        <View style={[styles.section, { paddingBottom: 0 }]}>
          <SectionTitle icon="$" title="Preços" />
        </View>
        <View style={{ paddingHorizontal: 32 }}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableColDesc, styles.tableHeaderText]}>Descrição</Text>
            <Text style={[styles.tableColQtd, styles.tableHeaderText]}>Qtd</Text>
            <Text style={[styles.tableColUnit, styles.tableHeaderText]}>Unitário</Text>
            <Text style={[styles.tableColTotal, styles.tableHeaderText]}>Total</Text>
          </View>
          {data.itens.map((item, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={styles.tableColDesc}>{item.descricao || "-"}</Text>
              <Text style={styles.tableColQtd}>{item.qtd}</Text>
              <Text style={styles.tableColUnit}>{formatBRL(item.unitario)}</Text>
              <Text style={styles.tableColTotal}>{formatBRL(item.qtd * item.unitario)}</Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalValue}>{formatBRL(total)}</Text>
          </View>
        </View>

        {/* Métodos de Pagamento */}
        <View style={[styles.section, { paddingBottom: 0 }]}>
          <SectionTitle icon="o" title="Métodos de Pagamento" />
        </View>
        <View style={styles.paymentRow}>
          {(
            [
              { key: "pix", label: "Pix" },
              { key: "dinheiro", label: "Dinheiro" },
              { key: "transferencia", label: "Transferência" },
              { key: "cartao", label: "Cartão" },
            ] as const
          ).map(({ key, label }) => (
            <View key={key} style={styles.paymentItem}>
              <View style={data.pagamentos[key] ? styles.checkboxChecked : styles.checkbox}>
                {data.pagamentos[key] && <Text style={styles.checkMark}>✓</Text>}
              </View>
              <Text style={styles.paymentLabel}>{label}</Text>
            </View>
          ))}
        </View>

        {/* Condições */}
        {data.condicoes ? (
          <View style={[styles.section, { paddingTop: 16 }]}>
            <SectionTitle icon=">" title="Condições de Contrato" />
            <Text style={styles.bodyText}>{data.condicoes}</Text>
          </View>
        ) : null}
      </Page>

      {/* ── Página 2: Assinaturas ──────────────────────────────────────────────── */}
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.headerCompany}>{MASTER.empresa}</Text>
          <Text style={styles.headerPhone}>{MASTER.telefone}</Text>
        </View>

        <View style={styles.sigPage}>
          <Text style={{ fontSize: 16, fontFamily: "Helvetica-Bold", color: DARK, marginBottom: 4 }}>Assinaturas</Text>
          <Text style={{ fontSize: 10, color: GRAY }}>Orçamento {data.numero}</Text>

          <View style={styles.sigRow}>
            <View style={styles.sigBlock}>
              <View style={styles.sigLine} />
              <Text style={styles.sigName}>{MASTER.empresa}</Text>
              <Text style={styles.sigRole}>Prestador</Text>
            </View>
            <View style={styles.sigBlock}>
              <View style={styles.sigLine} />
              <Text style={styles.sigName}>{data.cliente || "Cliente"}</Text>
              <Text style={styles.sigRole}>Cliente</Text>
            </View>
          </View>

          <Text style={styles.sigFooter}>Criado em {data.data}</Text>
        </View>
      </Page>
    </Document>
  );
}

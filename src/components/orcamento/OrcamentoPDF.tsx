import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { OrcamentoData, MASTER, calcTotal } from "./OrcamentoForm";

const TEAL = MASTER.teal;
const DARK = "#1a1a1a";
const GRAY = "#777777";
const LIGHT_GRAY = "#f5f5f5";
const BORDER = "#e8e8e8";

const styles = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 10, color: DARK, backgroundColor: "#ffffff" },

  // Header — centralizado como no master
  header: { backgroundColor: TEAL, paddingHorizontal: 32, paddingVertical: 24, alignItems: "center" },
  headerCompany: { fontSize: 20, fontFamily: "Helvetica-Bold", color: "#ffffff", marginBottom: 3 },
  headerPhone: { fontSize: 10, color: "rgba(255,255,255,0.85)" },

  // Title block — centralizado
  titleBlock: {
    paddingHorizontal: 32, paddingTop: 28, paddingBottom: 20,
    borderBottomWidth: 1, borderBottomColor: BORDER,
    alignItems: "center",
  },
  titleLabel: { fontSize: 26, fontFamily: "Helvetica-Bold", color: DARK, marginBottom: 5 },
  titleNumber: { fontSize: 12, color: TEAL, fontFamily: "Helvetica-Bold" },

  // Section
  section: { paddingHorizontal: 32, paddingTop: 22, paddingBottom: 2 },
  sectionHeader: { flexDirection: "row", alignItems: "center", marginBottom: 10, borderBottomWidth: 1, borderBottomColor: BORDER, paddingBottom: 6 },
  sectionIcon: { color: TEAL, marginRight: 6, fontSize: 12, fontFamily: "Helvetica-Bold" },
  sectionTitle: { fontSize: 12, fontFamily: "Helvetica-Bold", color: DARK },
  bodyText: { fontSize: 10, color: GRAY, lineHeight: 1.6 },

  // Bullets
  bullet: { flexDirection: "row", marginBottom: 5, marginLeft: 4 },
  bulletDot: { width: 12, color: GRAY, fontSize: 10 },
  bulletText: { flex: 1, fontSize: 10, color: GRAY, lineHeight: 1.5 },

  // Table — mais próximo do master
  tableWrap: { marginHorizontal: 32, borderRadius: 4, borderWidth: 1, borderColor: BORDER, overflow: "hidden" },
  tableHeader: { flexDirection: "row", backgroundColor: LIGHT_GRAY, paddingVertical: 7, paddingHorizontal: 10 },
  tableRow: { flexDirection: "row", borderTopWidth: 1, borderTopColor: BORDER, paddingVertical: 8, paddingHorizontal: 10 },
  tableColDesc: { flex: 3, fontSize: 9, color: DARK },
  tableColQtd: { width: 48, textAlign: "center", fontSize: 9, color: GRAY },
  tableColUnit: { width: 72, textAlign: "right", fontSize: 9, color: GRAY },
  tableColTotal: { width: 72, textAlign: "right", fontSize: 9, fontFamily: "Helvetica-Bold", color: DARK },
  tableHeaderText: { fontFamily: "Helvetica-Bold", fontSize: 8, color: GRAY, textTransform: "uppercase" },
  totalRow: {
    flexDirection: "row", justifyContent: "flex-end", alignItems: "center",
    borderTopWidth: 1, borderTopColor: BORDER,
    paddingVertical: 8, paddingHorizontal: 10,
  },
  totalLabel: { fontSize: 11, fontFamily: "Helvetica-Bold", color: DARK, marginRight: 12 },
  totalValue: { fontSize: 11, fontFamily: "Helvetica-Bold", color: TEAL, width: 72, textAlign: "right" },

  // Payment — pills como no master
  paymentRow: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 32, paddingTop: 8, gap: 6 },
  pill: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 4, borderWidth: 1,
  },
  pillActive: { backgroundColor: `${TEAL}18`, borderColor: TEAL },
  pillInactive: { backgroundColor: LIGHT_GRAY, borderColor: BORDER },
  pillText: { fontSize: 9, fontFamily: "Helvetica-Bold" },
  pillTextActive: { color: TEAL },
  pillTextInactive: { color: GRAY },

  // Signatures page — sem header, layout limpo como master
  sigPage: { flex: 1, paddingHorizontal: 56, paddingTop: 56, paddingBottom: 40 },
  sigPageTitle: { flexDirection: "row", alignItems: "center", marginBottom: 4 },
  sigPageTitleText: { fontSize: 18, fontFamily: "Helvetica-Bold", color: DARK },
  sigPageSub: { fontSize: 10, color: GRAY, marginBottom: 100 },
  sigRow: { flexDirection: "row", justifyContent: "space-between" },
  sigBlock: { width: "44%" },
  sigLine: { borderBottomWidth: 1, borderBottomColor: "#999", marginBottom: 8 },
  sigName: { fontSize: 10, color: DARK, textAlign: "center" },
  sigRole: { fontSize: 9, color: GRAY, textAlign: "center", marginTop: 2 },
  sigFooter: { marginTop: 40, textAlign: "center", fontSize: 10, fontFamily: "Helvetica-Bold", color: DARK },
});

function formatBRL(v: number) {
  return "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function SectionHeader({ icon, title }: { icon: string; title: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionIcon}>{icon}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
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

        {/* Header centralizado */}
        <View style={styles.header}>
          <Text style={styles.headerCompany}>{MASTER.empresa}</Text>
          <Text style={styles.headerPhone}>{MASTER.telefone}</Text>
        </View>

        {/* Título centralizado */}
        <View style={styles.titleBlock}>
          <Text style={styles.titleLabel}>Orçamento</Text>
          <Text style={styles.titleNumber}>[{data.numero}]</Text>
        </View>

        {/* Relatório Inicial */}
        {data.relatorio ? (
          <View style={styles.section}>
            <SectionHeader icon=">" title="Relatório inicial" />
            <Text style={styles.bodyText}>{data.relatorio}</Text>
          </View>
        ) : null}

        {/* Atividades */}
        {data.atividades.filter(Boolean).length > 0 ? (
          <View style={styles.section}>
            <SectionHeader icon=">" title="Descrição das atividades" />
            {data.atividades.filter(Boolean).map((ativ, i) => (
              <View key={i} style={styles.bullet}>
                <Text style={styles.bulletDot}>•</Text>
                <Text style={styles.bulletText}>{ativ}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* Tabela de Preços */}
        <View style={styles.section}>
          <SectionHeader icon="$" title="Preços" />
        </View>
        <View style={styles.tableWrap}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableColDesc, styles.tableHeaderText]}>Descrição</Text>
            <Text style={[styles.tableColQtd, styles.tableHeaderText]}>Qtde.</Text>
            <Text style={[styles.tableColUnit, styles.tableHeaderText]}>Valor unit.</Text>
            <Text style={[styles.tableColTotal, styles.tableHeaderText]}>Total</Text>
          </View>
          {data.itens.map((item, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={styles.tableColDesc}>{item.descricao || "-"}</Text>
              <Text style={styles.tableColQtd}>{item.qtd} serv.</Text>
              <Text style={styles.tableColUnit}>{formatBRL(item.unitario)}</Text>
              <Text style={styles.tableColTotal}>{formatBRL(item.qtd * item.unitario)}</Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatBRL(total)}</Text>
          </View>
        </View>

        {/* Métodos de Pagamento — pills */}
        <View style={styles.section}>
          <SectionHeader icon="o" title="Métodos de pagamento" />
        </View>
        <View style={styles.paymentRow}>
          {(
            [
              { key: "pix", label: "Pix" },
              { key: "dinheiro", label: "Dinheiro" },
              { key: "transferencia", label: "Transferência" },
              { key: "cartao", label: "Cartão" },
            ] as const
          ).map(({ key, label }) =>
            data.pagamentos[key] ? (
              <View key={key} style={[styles.pill, styles.pillActive]}>
                <Text style={[styles.pillText, styles.pillTextActive]}>{label}</Text>
              </View>
            ) : null
          )}
        </View>

        {/* Condições */}
        {data.condicoes ? (
          <View style={[styles.section, { paddingTop: 18 }]}>
            <SectionHeader icon=">" title="Condições de contrato" />
            <Text style={styles.bodyText}>{data.condicoes}</Text>
          </View>
        ) : null}
      </Page>

      {/* ── Página 2: Assinaturas — sem header, layout limpo ──────────────────── */}
      <Page size="A4" style={styles.page}>
        <View style={styles.sigPage}>
          <View style={styles.sigPageTitle}>
            <Text style={styles.sigPageTitleText}>Assinaturas</Text>
          </View>
          <Text style={styles.sigPageSub}>Orçamento {data.numero}</Text>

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

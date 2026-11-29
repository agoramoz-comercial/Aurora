/** Report content builder (31-section crowdfunding structure) + preview + Word/HTML export. */
import type { HubState } from "../../hooks/useHub";
import { checklistEvidence, modelFor, votingChairs } from "../../domain/derived";
import { byYear, dcf, fundingNeed, ratios, wacc } from "../../domain/model";
import { COMPANY, DEMO_LABEL, METHOD_NOTICE, COMMITTEE_NOTICE } from "../../data/demo";
import { mzn, pct, x } from "../../lib/format";
import { residual } from "../risk/RiskHeatmap";

export interface Section {
  t: string;
  b: string;
}

export const REPORT_TYPES = [
  "Crowdfunding",
  "Resumo executivo",
  "Diagnóstico financeiro",
  "Risco",
  "Valuation",
  "Memorando de investimento",
  "Monitorização",
] as const;

export function buildReport(s: HubState, tipo: string, cenario = s.report.cenario): Section[] {
  const rows = modelFor(s, { scenario: cenario });
  const r25 = byYear(rows, 2025);
  const ra = ratios(rows, 2025);
  const w = wacc(s.waccIn).wacc;
  const d = dcf(rows, w, s.g);
  const need = fundingNeed(rows);
  const dec = s.decision;
  const missing = Object.entries(checklistEvidence(s))
    .filter(([, v]) => !v)
    .map(([k]) => k);
  const top = [...s.risks].sort((a, b) => residual(b) - residual(a)).slice(0, 3);
  const all: Section[] = [
    {
      t: "Capa",
      b: `${COMPANY.nomeLegal} — Relatório ${tipo}. Processo ${s.process.id ?? "(sem identificador)"}.`,
    },
    { t: "Versão", b: `Versão v0.${s.process.versao} · cenário ${cenario} · ${s.report.idioma}.` },
    {
      t: "Limitações",
      b: `${DEMO_LABEL} Contas 2023 não auditadas; aging de clientes em falta; dados de mercado ilustrativos. ${COMMITTEE_NOTICE}`,
    },
    {
      t: "Resumo executivo",
      b: `Receita 2025 de ${mzn(r25.receita)} (CAGR 2023–25 ≈ ${pct((Math.pow(r25.receita / byYear(rows, 2023).receita, 0.5) - 1) * 100)}), margem EBITDA ${pct(ra.margemEbitda)}, DSO ${Math.round(ra.dso)} dias. Necessidade de financiamento estimada em ${mzn(need)} no cenário ${cenario}. Equity value (DCF) ${mzn(d.equity)}. Decisão: ${dec ? dec.resultado : "pendente de decisão humana"}.`,
    },
    {
      t: "Identificação",
      b: `${COMPANY.nomeLegal} (${COMPANY.nomeComercial}), ${COMPANY.pais}, NUIT ${COMPANY.nuit}, ${COMPANY.empregados} trabalhadores.`,
    },
    { t: "Estrutura societária", b: "A confirmar com certidão comercial (documento em falta)." },
    {
      t: "Finalidade",
      b: `Objetivos do processo: ${s.process.objetivos.join(", ") || "—"}. Financiar linha de massas e fundo de maneio.`,
    },
    { t: "Setor", b: `${COMPANY.setor} · ${COMPANY.subsetor} · média empresa.` },
    { t: "Mercado", b: "Crescimento de 4–6% a/a (estimativa, confiança baixa). Ver passo 15." },
    {
      t: "Modelo de receita",
      b: "Venda por grosso B2B de farinhas (46%), massas (31%) e rações (23%).",
    },
    {
      t: "Contas históricas",
      b: `Receita 2023–2025: ${[2023, 2024, 2025].map((y) => mzn(byYear(rows, y).receita)).join(" · ")}.`,
    },
    {
      t: "Rentabilidade",
      b: `Margem bruta ${pct(ra.margemBruta)}, EBITDA ${pct(ra.margemEbitda)}, líquida ${pct(ra.margemLiquida)}, ROE ${pct(ra.roe)}.`,
    },
    {
      t: "Fundo de maneio",
      b: `DSO ${Math.round(ra.dso)} · DIO ${Math.round(ra.dio)} · DPO ${Math.round(ra.dpo)} · ciclo ${Math.round(ra.ccc)} dias.`,
    },
    {
      t: "Cash flow",
      b: `Cash flow operacional 2025 de ${mzn(r25.cfo)}; caixa final ${mzn(r25.caixaFinal)}.`,
    },
    {
      t: "Dívida",
      b: `Dívida ${mzn(r25.divida)}; dívida líquida/EBITDA ${x(ra.dividaLiquidaEbitda)}; DSCR ${x(ra.dscr)}.`,
    },
    {
      t: "Benchmark",
      b: `Peer group anonimizado de ${s.peers.filter((p) => p.incluida).length} empresas; DSO acima do 3.º quartil.`,
    },
    {
      t: "Pressupostos",
      b: `${s.assumptions.length} drivers documentados com fonte, responsável e condição de invalidação.`,
    },
    { t: "Cenários", b: s.scenarios.map((c) => `${c.nome} ${c.probabilidade}%`).join(" · ") },
    {
      t: "Valuation",
      b: d.ok
        ? `EV ${mzn(d.ev)}, equity ${mzn(d.equity)} (WACC ${pct(w)}, g ${pct(s.g)}).`
        : "DCF bloqueado.",
    },
    { t: "Stress tests", b: s.stressRun ? "Executados (passo 29)." : "Não executados." },
    { t: "Riscos", b: top.map((r) => `${r.id} ${r.risco} (residual ${residual(r)})`).join("; ") },
    {
      t: "Uso dos fundos",
      b: "Linha de massas 60% · fundo de maneio 30% · contingência 10% (proposta).",
    },
    { t: "Milestones", b: s.funding.milestones },
    {
      t: "Termos",
      b: `${s.funding.modalidade}: ${mzn(s.funding.minimo)}–${mzn(s.funding.maximo)}, taxa ${pct(s.funding.taxa)}, prazo ${s.funding.prazoMeses} meses, carência ${s.funding.carenciaMeses} meses. Requer validação jurídica e regulatória da jurisdição.`,
    },
    {
      t: "Pareceres",
      b: `${s.opinions.length} pareceres de ${votingChairs(s).length} cadeiras com voto. ${METHOD_NOTICE}`,
    },
    {
      t: "Decisão",
      b: dec
        ? `${dec.resultado} por ${dec.decisor} (${dec.funcao}) em ${dec.data}, versão ${dec.versao}.`
        : "Pendente.",
    },
    { t: "Condições", b: dec?.condicoes || "—" },
    {
      t: "Dados em falta",
      b: missing.length ? missing.join("; ") : "Nenhum item do checklist em falta.",
    },
    {
      t: "Fontes",
      b: "Documentos D01–D10 (fictícios), peer group anonimizado (demo), Biblioteca de Metodologias e Conhecimento Autorizado.",
    },
    { t: "Anexos", b: s.report.anexos.join(", ") || "—" },
    {
      t: "Registo de aprovação",
      b:
        s.audit
          .filter((e) => e.tipo === "Aprovação")
          .slice(0, 6)
          .map((e) => `${e.quando} ${e.oQue}`)
          .join("; ") || "—",
    },
  ];
  if (tipo === "Crowdfunding") return all;
  const pick = (names: string[]) => all.filter((x) => names.includes(x.t));
  if (tipo === "Resumo executivo")
    return pick([
      "Capa",
      "Versão",
      "Resumo executivo",
      "Riscos",
      "Termos",
      "Decisão",
      "Limitações",
    ]);
  if (tipo === "Risco")
    return pick([
      "Capa",
      "Versão",
      "Limitações",
      "Riscos",
      "Stress tests",
      "Dívida",
      "Dados em falta",
      "Registo de aprovação",
    ]);
  if (tipo === "Valuation")
    return pick([
      "Capa",
      "Versão",
      "Limitações",
      "Pressupostos",
      "Cenários",
      "Valuation",
      "Benchmark",
      "Fontes",
    ]);
  if (tipo === "Monitorização")
    return pick(["Capa", "Versão", "Milestones", "Termos", "Condições", "Riscos"]);
  return pick([
    "Capa",
    "Versão",
    "Limitações",
    "Resumo executivo",
    "Contas históricas",
    "Rentabilidade",
    "Fundo de maneio",
    "Cash flow",
    "Dívida",
    "Benchmark",
    "Fontes",
  ]);
}

export function ReportPreview({ sections, title }: { sections: Section[]; title: string }) {
  return (
    <article
      className="rounded-xl bg-[#f8fafc] p-6 text-[#0f172a]"
      aria-label={`Pré-visualização: ${title}`}
    >
      <div className="mb-3 rounded-md bg-[#fef3c7] px-3 py-1.5 text-[11.5px] text-[#92400e]">
        {DEMO_LABEL}
      </div>
      <h2 className="text-[18px] font-bold">{title}</h2>
      <ol className="mt-3 space-y-2.5">
        {sections.map((s, i) => (
          <li key={s.t}>
            <h3 className="text-[13px] font-semibold">
              {i + 1}. {s.t}
            </h3>
            <p className="text-[12.5px] leading-relaxed text-[#334155]">{s.b}</p>
          </li>
        ))}
      </ol>
    </article>
  );
}

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
export function exportWord(sections: Section[], title: string) {
  const html = `<html><head><meta charset="utf-8"><title>${esc(title)}</title></head><body style="font-family:Calibri,Arial">
<p style="background:#fef3c7;padding:4px">${esc(DEMO_LABEL)}</p><h1>${esc(title)}</h1>
${sections.map((s, i) => `<h3>${i + 1}. ${esc(s.t)}</h3><p>${esc(s.b)}</p>`).join("\n")}</body></html>`;
  const blob = new Blob([html], { type: "application/msword" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${title.replace(/[^\w-]+/g, "_")}.doc`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

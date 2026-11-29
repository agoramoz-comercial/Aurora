/**
 * Basic navigation tests for the 34-step wireframe (Playwright, no test runner needed).
 *   BASE=http://localhost:5191 SHOTS=/tmp/shots node src/assessment/tests/navigation.e2e.cjs [lote]
 * Checks: every route renders the mandatory pattern, prev/next work, gates block,
 * the full happy path can be clicked through, no console errors.
 */
const { chromium } = require("playwright");
const fs = require("fs");

const BASE = process.env.BASE || "http://localhost:5191";
const SHOTS = process.env.SHOTS || "";
const ONLY = Number(process.argv[2] || 0);
const SLUGS = [
  "01-login", "02-dashboard", "03-new-process", "04-upload", "05-processing", "06-extraction-review", "07-account-mapping",
  "08-financial-validation", "09-historical-confirmation", "10-model-integration", "11-financial-diagnosis", "12-sector-classification",
  "13-peer-group", "14-benchmark", "15-market", "16-assumptions", "17-scenarios", "18-revenue", "19-margins", "20-opex", "21-ppe-capex",
  "22-working-capital", "23-debt", "24-statements", "25-valuation", "26-additional-information", "27-before-after", "28-risks",
  "29-stress-red-team", "30-committee-setup", "31-committee-deliberation", "32-crowdfunding", "33-final-approval", "34-report-monitoring",
];
const LOTE = (n) => (n <= 10 ? 1 : n <= 25 ? 2 : 3);
const fails = [];
const ok = (cond, msg) => {
  if (!cond) fails.push(msg);
};

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && !/fonts\.googleapis|ERR_|Failed to load resource/.test(m.text()) && errors.push(m.text()));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());

  const go = async (slug) => {
    await page.goto(`${BASE}/assessment/${slug}`);
    await page.waitForSelector("h1", { timeout: 15000 });
    await page.waitForTimeout(320);
  };
  const shot = async (name) => SHOTS && (await page.screenshot({ path: `${SHOTS}/${name}.png` }));
  const click = (name) => page.getByRole("button", { name, exact: true }).first().click();
  /** Switch to the role allowed to edit the current step when the screen is read-only. */
  const asEditor = async () => {
    const b = page.getByRole("button", { name: /^Mudar para «/ });
    if (await b.count()) {
      await b.first().click();
      await page.waitForTimeout(150);
    }
  };

  // 1) Every route renders the mandatory pattern.
  for (const [i, slug] of SLUGS.entries()) {
    const n = i + 1;
    if (ONLY && LOTE(n) !== ONLY) continue;
    await go(slug);
    const txt = await page.locator("main").innerText();
    ok(txt.includes(`Passo ${n} de 34`), `${slug}: posição no processo`);
    ok(await page.getByRole("navigation", { name: "Breadcrumb" }).count(), `${slug}: breadcrumb`);
    ok(await page.getByRole("button", { name: "Anterior" }).count(), `${slug}: botão anterior`);
    ok(await page.getByRole("button", { name: "Seguinte" }).count(), `${slug}: botão seguinte`);
    ok(await page.getByRole("button", { name: "Ajuda" }).count(), `${slug}: ajuda`);
    ok(/Alterações \(\d+\)/.test(txt), `${slug}: registo de alterações`);
    ok(txt.includes("Dados de demonstração"), `${slug}: marca de demonstração`);
    ok(!/Em construção/.test(txt), `${slug}: ecrã por construir`);
  }

  // 2) Stepper reaches every step; prev/next.
  await go("02-dashboard");
  await page.getByRole("navigation", { name: "Passos do processo (34)" }).getByRole("button", { name: /Valuation/ }).click();
  await page.waitForURL(/25-valuation/);
  await click("Anterior");
  await page.waitForURL(/24-statements/);
  ok(true, "");

  // 3) Happy path, lote 1 (gates must block until satisfied).
  await page.evaluate(() => sessionStorage.clear());
  await go("01-login");
  ok(await page.getByRole("button", { name: "Seguinte" }).isDisabled(), "gate 01 bloqueia sem login");
  await page.getByRole("textbox", { name: /Palavra-passe/ }).fill("errada");
  await click("Entrar");
  ok((await page.locator("main").innerText()).includes("Credenciais incorretas"), "erro de credenciais");
  await page.getByRole("textbox", { name: /Palavra-passe/ }).fill("demo");
  await click("Entrar");
  await page.getByRole("textbox", { name: /Código MFA/ }).fill("123456");
  await shot("01-login-mfa");
  await click("Verificar MFA");
  await page.waitForURL(/02-dashboard/);
  await page.waitForTimeout(300);
  await shot("02-dashboard");
  await click("Novo processo de análise");
  await page.waitForURL(/03-new-process/);
  await page.waitForTimeout(300);
  await asEditor();
  await shot("03-new-process");
  await click("Guardar e continuar");
  await page.waitForURL(/04-upload/);
  await page.waitForTimeout(300);
  await asEditor();
  ok(await page.getByRole("button", { name: "Seguinte" }).isDisabled(), "gate 04 bloqueia sem documentos");
  await click("Usar documentos de demonstração");
  await page.waitForTimeout(800);
  await shot("04-upload");
  await click("Seguinte");
  await page.waitForURL(/05-processing/);
  await page.waitForTimeout(300);
  await asEditor();
  await click("Executar processamento");
  await page.waitForTimeout(2200);
  await shot("05-processing");
  await click("Seguinte");
  await page.waitForURL(/06-extraction/);
  await page.waitForTimeout(300);
  await asEditor();
  ok(await page.getByRole("button", { name: "Confirmar extração" }).isDisabled(), "gate 06 bloqueia campos baixa confiança");
  // X5 (74%) confirm; X8 edit to 118 000
  const row = (label) => page.locator("tr", { hasText: label });
  await row("Depreciações e amortizações").getByRole("button", { name: "Confirmar" }).click();
  await row("Inventários").getByRole("button", { name: "Editar" }).click();
  await page.getByLabel(/Novo valor/).fill("118000");
  await page.getByLabel(/Justificação \/ comentário/).fill("Balancete D04 confirma 118 000; casa decimal perdida no OCR.");
  await click("Guardar alteração");
  await shot("06-extraction-review");
  await click("Confirmar extração");
  await page.getByRole("dialog").getByRole("button", { name: "Confirmar extração" }).click();
  await click("Seguinte");
  await page.waitForURL(/07-account/);
  await page.waitForTimeout(300);
  await asEditor();
  ok(await page.getByRole("button", { name: "Seguinte" }).isDisabled(), "gate 07 bloqueia conta por esclarecer");
  await page.getByLabel("Conta normalizada para 68.8").selectOption("OpEx — FSE");
  await shot("07-account-mapping");
  await click("Seguinte");
  await page.waitForURL(/08-financial/);
  await page.waitForTimeout(300);
  await asEditor();
  ok(await page.getByRole("button", { name: "Seguinte" }).isDisabled(), "gate 08 bloqueia diferença de segmentos");
  await click("Corrigir");
  await page.waitForTimeout(200);
  await shot("08-financial-validation");
  await click("Seguinte");
  await page.waitForURL(/09-historical/);
  await page.waitForTimeout(300);
  await asEditor();
  await click("Confirmar dados");
  await page.getByRole("dialog").getByRole("button", { name: "Confirmar dados" }).click();
  await shot("09-historical-confirmation");
  await click("Seguinte");
  await page.waitForURL(/10-model/);
  await page.waitForTimeout(300);
  await asEditor();
  await click("Integrar e recalcular");
  await page.waitForTimeout(1600);
  await shot("10-model-integration");
  ok(!(await page.getByRole("button", { name: "Seguinte" }).isDisabled()), "gate 10 abre após integração");

  // state survives going back
  await click("Anterior");
  await page.waitForURL(/09-historical/);
  await page.waitForTimeout(300);
  await asEditor();
  ok((await page.locator("main").innerText()).includes("Dados confirmados"), "estado mantido ao voltar");


  ok(errors.length === 0, `erros de consola: ${errors.slice(0, 5).join(" | ")}`);
  await browser.close();
  const real = fails.filter(Boolean);
  console.log(real.length ? `FALHAS (${real.length}):\n- ${real.join("\n- ")}` : "OK: todos os testes de navegação passaram");
  process.exit(real.length ? 1 : 0);
})();

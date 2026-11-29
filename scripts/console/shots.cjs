/**
 * Aurora v4 «Console» checks (Playwright from the system; dev server running).
 *   BASE=http://localhost:5173 OUT=/tmp/out [AXE=/path/axe.min.js] node scripts/console/shots.cjs [areas|userflow|all]
 * areas    · every area in v3 and v4 at 1440×900 + v4 on iPhone 13: no page errors,
 *            no horizontal scroll, optional axe (serious/critical) on v4 Início and one area.
 * userflow · click-by-click map of the v4 shell with the next interaction marked.
 * Captures use ?field=webgl2: headless Chromium cannot screenshot WebGPU canvases
 * (the WGSL output was verified pixel-equal to the WebGL2 path).
 */
const { chromium, devices } = require("playwright");
const fs = require("fs");

const BASE = process.env.BASE || "http://localhost:5173";
const OUT = process.env.OUT || "console-shots";
const AXE = process.env.AXE;
const MODE = process.argv[2] || "all";
const LABELS = [
  "Notícias",
  "Aurora Chat",
  "Finanças Pessoais",
  "Portfolio Management",
  "Analytics",
  "Corretoras",
  "Benchmark & Projeções",
  "Plano de Negócios",
  "Modelo Financeiro & DCF Hub",
  "Operadores",
  "Marketplace",
  "Definições",
];
const slug = (t) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const WAIT = Number(process.env.WAIT || 3200);
const report = { errors: [], overflow: [], axe: [], steps: [] };
fs.mkdirSync(OUT, { recursive: true });

async function newPage(b, opts) {
  const c = await b.newContext(opts);
  const p = await c.newPage();
  p.on("pageerror", (e) => report.errors.push(`${p.url()} · ${e.message}`));
  await p.route(/fonts\.(googleapis|gstatic)\.com|wikimedia\.org|alphavantage/, (r) => r.abort());
  return p;
}
async function axe(p, where) {
  if (!AXE) return;
  await p.addScriptTag({ path: AXE });
  const v = await p.evaluate(async () =>
    (await window.axe.run(document, { resultTypes: ["violations"] })).violations
      .filter((x) => x.impact === "serious" || x.impact === "critical")
      .map((x) => ({ id: x.id, impact: x.impact, n: x.nodes.length })),
  );
  report.axe.push({ where, violations: v });
}
const overflow = async (p, where) => {
  const w = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (w > 1) report.overflow.push({ where, px: w });
};

async function areas(b) {
  for (const design of ["v3", "v4"]) {
    const p = await newPage(b, { viewport: { width: 1440, height: 900 } });
    await p.goto(`${BASE}/?design=${design}&field=webgl2`);
    await p.waitForTimeout(WAIT);
    if (design === "v4") {
      await p.screenshot({ path: `${OUT}/${design}-00-inicio.png` });
      await axe(p, "v4 Início");
    }
    for (const [i, label] of LABELS.entries()) {
      await p
        .getByRole("navigation", { name: "Navegação principal" })
        .getByRole("button", { name: label, exact: true })
        .click();
      await p.waitForTimeout(WAIT);
      await p.screenshot({
        path: `${OUT}/${design}-${String(i + 1).padStart(2, "0")}-${slug(label)}.png`,
      });
      await overflow(p, `${design} ${label}`);
      if (design === "v4" && label === "Operadores") await axe(p, "v4 Operadores");
    }
    await p.context().close();
  }
  const m = await newPage(b, devices["iPhone 13"]);
  await m.goto(`${BASE}/?design=v4&field=webgl2`);
  await m.waitForTimeout(WAIT);
  await m.screenshot({ path: `${OUT}/m-v4-00-inicio.png` });
  await overflow(m, "v4 móvel Início");
  const bar = m.getByRole("navigation", { name: "Áreas" }).getByRole("button");
  for (const [i, label] of LABELS.entries()) {
    await bar.nth(i + 1).click();
    await m.waitForTimeout(WAIT);
    await m.screenshot({
      path: `${OUT}/m-v4-${String(i + 1).padStart(2, "0")}-${slug(label)}.png`,
    });
    await overflow(m, `v4 móvel ${label}`);
  }
  await m.context().close();
}

async function mark(p, box, n, label, kind) {
  await p.evaluate(
    ({ box, n, label, kind }) => {
      const root = document.createElement("div");
      root.id = "uf-mark";
      root.style.cssText =
        "position:fixed;inset:0;pointer-events:none;z-index:99999;font-family:Inter,system-ui,sans-serif";
      const c = kind === "key" ? "#ffb020" : kind === "state" ? "#38d39f" : "#ff3d9a";
      if (box) {
        const ring = document.createElement("div");
        ring.style.cssText = `position:absolute;left:${box.x - 6}px;top:${box.y - 6}px;width:${box.width + 12}px;height:${box.height + 12}px;border:3px solid ${c};border-radius:18px;box-shadow:0 0 0 4px rgba(0,0,0,.45),0 0 28px ${c}`;
        root.appendChild(ring);
        if (kind === "click") {
          const dot = document.createElement("div");
          dot.style.cssText = `position:absolute;left:${box.x + box.width / 2 - 11}px;top:${box.y + box.height / 2 - 11}px;width:22px;height:22px;border-radius:50%;background:${c};border:3px solid #fff`;
          root.appendChild(dot);
        }
      }
      const tag = document.createElement("div");
      const tx = box ? Math.min(window.innerWidth - 330, Math.max(8, box.x - 6)) : 16;
      const ty = box ? (box.y > 70 ? box.y - 52 : box.y + box.height + 14) : 16;
      tag.style.cssText = `position:absolute;left:${tx}px;top:${ty}px;display:flex;align-items:center;gap:10px;padding:6px 14px 6px 6px;border-radius:999px;background:#0b1120;border:2px solid ${c};color:#fff;font-weight:700;font-size:15px;max-width:${window.innerWidth - 24}px`;
      tag.innerHTML = `<span style="display:grid;place-items:center;width:28px;height:28px;flex:none;border-radius:50%;background:${c};color:#0b1120">${n}</span>${label}`;
      root.appendChild(tag);
      document.body.appendChild(root);
    },
    { box, n, label, kind },
  );
}
const activeBox = (p) =>
  p.evaluate(() => {
    const r = document.activeElement?.getBoundingClientRect();
    return r && r.width ? { x: r.x, y: r.y, width: r.width, height: r.height } : null;
  });

async function step(p, s) {
  const n = report.steps.length + 1;
  const box = s.box ? await s.box() : null;
  await mark(p, box, n, s.label, s.kind);
  const file = `${String(n).padStart(2, "0")}-${s.flow.toLowerCase()}-${s.slug}.png`;
  await p.screenshot({ path: `${OUT}/userflow-${file}` });
  await p.evaluate(() => document.getElementById("uf-mark")?.remove());
  const observed = s.check ? await s.check() : "OK";
  report.steps.push({
    n,
    flow: s.flow,
    file: `userflow-${file}`,
    screen: s.screen,
    action: s.label,
    expected: s.expected,
    observed,
  });
  if (s.act) {
    await s.act();
    await p.waitForTimeout(s.wait ?? WAIT);
  }
}

async function userflow(b) {
  const p = await newPage(b, { viewport: { width: 1440, height: 900 } });
  await p.goto(`${BASE}/?design=v4&field=webgl2`);
  await p.waitForTimeout(WAIT);
  const tiles = () => p.getByRole("group", { name: "Áreas da Aurora" }).getByRole("button");
  const view = () => p.locator("[data-console-view]").getAttribute("data-console-view");
  const ok = (cond) => (cond ? "OK" : "achado");
  await step(p, {
    flow: "F1",
    slug: "inicio",
    screen: "Início",
    kind: "state",
    label: "Início · foco no 1.º cartão",
    box: () => activeBox(p),
    expected: "Abre no Início com foco em «Notícias» e o título alinhado",
    check: async () =>
      ok(
        (await view()) === "inicio" && (await p.locator("h1").first().textContent()) === "Notícias",
      ),
    act: () => p.keyboard.press("ArrowRight"),
    wait: 1500,
  });
  await step(p, {
    flow: "F1",
    slug: "seta",
    screen: "Início",
    kind: "key",
    label: "Tecla →",
    box: () => activeBox(p),
    expected: "Foco em «Aurora Chat»; a luz muda para rosa",
    check: async () => ok((await p.locator("h1").first().textContent()) === "Aurora Chat"),
    act: async () => {
      await p.keyboard.press("ArrowRight");
      await p.keyboard.press("ArrowRight");
    },
    wait: 1500,
  });
  await step(p, {
    flow: "F1",
    slug: "enter",
    screen: "Início · Portfolio em foco",
    kind: "key",
    label: "Enter · abrir área",
    box: () => activeBox(p),
    expected: "Abre Portfolio Management (área real)",
    check: async () => ok((await p.locator("h1").first().textContent()) === "Portfolio Management"),
    act: () => p.keyboard.press("Enter"),
  });
  await step(p, {
    flow: "F2",
    slug: "area",
    screen: "Portfolio Management",
    kind: "state",
    label: "N1 · faixa da área + área real",
    box: () => p.locator("h1").first().boundingBox(),
    expected: "Faixa «Área 4 de 12» por cima da área real, sem alterações",
    check: async () => ok((await view()) === "grid"),
    act: () => p.keyboard.press("Alt+ArrowRight"),
  });
  await step(p, {
    flow: "F2",
    slug: "alt-seta",
    screen: "Analytics",
    kind: "key",
    label: "Alt + → · área seguinte",
    box: () => p.locator("h1").first().boundingBox(),
    expected: "Passa para Analytics; a luz fica âmbar",
    check: async () => ok((await view()) === "bars"),
    act: () => p.keyboard.press("Control+k"),
    wait: 1200,
  });
  await step(p, {
    flow: "F2",
    slug: "pesquisa",
    screen: "Analytics · ⌘K",
    kind: "key",
    label: "⌘K · pesquisa",
    box: () => p.getByRole("dialog").first().boundingBox(),
    expected: "Abre a pesquisa por cima; Esc fecha só a pesquisa",
    check: async () => ok((await p.getByRole("dialog").count()) > 0),
    act: () => p.keyboard.press("Escape"),
    wait: 1000,
  });
  await step(p, {
    flow: "F2",
    slug: "esc",
    screen: "Analytics",
    kind: "key",
    label: "Esc · voltar ao Início",
    box: () => p.locator("h1").first().boundingBox(),
    expected: "Com a pesquisa fechada, Esc volta ao Início",
    check: async () => ok((await view()) === "bars"),
    act: () => p.keyboard.press("Escape"),
  });
  const op = () =>
    p
      .getByRole("navigation", { name: "Navegação principal" })
      .getByRole("button", { name: "Operadores", exact: true });
  await step(p, {
    flow: "F2",
    slug: "barra",
    screen: "Início",
    kind: "click",
    label: "Clique · Operadores",
    box: () => op().boundingBox(),
    expected: "Abre Operadores pela barra de áreas",
    check: async () => ok((await view()) === "inicio"),
    act: () => op().click(),
  });
  await step(p, {
    flow: "F2",
    slug: "operadores",
    screen: "Operadores",
    kind: "state",
    label: "Operadores (área real)",
    box: () => p.locator("h1").first().boundingBox(),
    expected: "Área real de Operadores na moldura v4",
    check: async () => ok((await view()) === "operadores"),
  });
  await p.context().close();

  const m = await newPage(b, devices["iPhone 13"]);
  await m.goto(`${BASE}/?design=v4&field=webgl2`);
  await m.waitForTimeout(WAIT);
  const bar = () => m.getByRole("navigation", { name: "Áreas" });
  await step(m, {
    flow: "F3",
    slug: "movel-inicio",
    screen: "Telemóvel · Início",
    kind: "state",
    label: "Barra de áreas em baixo",
    box: () => bar().boundingBox(),
    expected: "Sem atalhos de teclado; barra inferior com Início e as 12 áreas",
    check: async () =>
      ok(
        !(await m.locator(".c4-hints").isVisible()) &&
          (await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)),
      ),
    act: () => bar().getByRole("button").nth(4).click(),
  });
  await step(m, {
    flow: "F3",
    slug: "movel-area",
    screen: "Telemóvel · Portfolio",
    kind: "click",
    label: "Toque · Início",
    box: () => bar().getByRole("button").first().boundingBox(),
    expected: "Área aberta; o toque em Início regressa",
    check: async () =>
      ok((await m.locator("[data-console-view]").getAttribute("data-console-view")) === "grid"),
    act: () => bar().getByRole("button").first().click(),
  });
  await step(m, {
    flow: "F3",
    slug: "movel-regresso",
    screen: "Telemóvel · Início",
    kind: "state",
    label: "De volta ao Início",
    box: () => m.getByRole("group", { name: "Áreas da Aurora" }).boundingBox(),
    expected: "Carril de áreas com deslize",
    check: async () =>
      ok((await m.locator("[data-console-view]").getAttribute("data-console-view")) === "inicio"),
  });
  await m.context().close();
}

(async () => {
  const b = await chromium.launch({
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  if (MODE === "areas" || MODE === "all") await areas(b);
  if (MODE === "userflow" || MODE === "all") await userflow(b);
  await b.close();
  fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));
  const axeBad = report.axe.reduce((a, x) => a + x.violations.length, 0);
  const finds = report.steps.filter((s) => s.observed !== "OK");
  console.log(
    `erros: ${report.errors.length} · overflow: ${report.overflow.length} · axe graves: ${axeBad} · passos: ${report.steps.length} (${finds.length} com achado)`,
  );
  if (report.errors.length) console.log(report.errors.slice(0, 5).join("\n"));
  if (report.overflow.length) console.log(JSON.stringify(report.overflow));
  if (axeBad) console.log(JSON.stringify(report.axe));
  if (finds.length) console.log(finds.map((s) => `${s.n} ${s.action}`).join("\n"));
  process.exit(report.errors.length || axeBad ? 1 : 0);
})();

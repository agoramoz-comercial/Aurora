# Plano de código — tokens do Hub (proposta, não aplicada)

Fonte: `docs/assessment/design/tokens.json`. Alvo: `src/assessment/app/hub.css` (âmbito `.afi`). Os nomes `--afi-*` mantêm-se; só mudam valores, e entram variáveis novas com prefixo `--afi-`.

## 1. Mapeamento de variáveis
| Variável atual | Token | Novo valor |
|---|---|---|
| `--afi-bg` / `--afi-bg2` | `color.bg.base` / `.raised` | `#05070d` / `#0a0f1c` |
| `--afi-panel` | `glass.regular.fill` | `rgba(20,27,44,.74)` |
| `--afi-panel2` | `glass.thin.fill` | `rgba(26,34,54,.58)` |
| `--afi-line` / `--afi-line2` | `color.line.subtle` / `.default` | branco 7% / 12% |
| `--afi-text` / `--afi-muted` / `--afi-dim` | `color.text.primary/secondary/tertiary` | `#f3f6fb` / `#b9c4d6` / `#95a3b9` |
| `--afi-blue` / `--afi-blue-strong` | `accent.ring` / `accent.fill` | `#8fb8ff` / `#2b63e0` |
| `--afi-green/amber/red/violet` | `status.*` | `#5ee3a1` / `#f6c95a` / `#ff8a8a` / `#bfa8ff` |
| `--afi-r` | `radius.lg` | `20px` |
| `--afi-ease` | `motion.easing.standard` | inalterado |

Novas: `--afi-glass-{thin,regular,thick}-{fill,blur,border,hi}`, `--afi-shadow-{1,2,3}`, `--afi-r-{sm,md,xl}`, `--afi-dur-{fast,base,slow}`, `--afi-ease-emph`, `--afi-ring`, `--afi-focus-glow`, `--afi-ambient-1/2`.

## 2. Classes que mudam
- **`.afi`**: fundo com `--afi-ambient-1/2` (radiais) sobre `--afi-bg`; `font-size` 15px.
- **`.afi-card`**: material regular (fill, `blur(24px) saturate(1.3)`, borda, `inset 0 1px 0 var(--afi-glass-regular-hi)`, `--afi-shadow-2`), raio 20px; `-h`/`-b` com `space.4/5`. Variante `.afi-card[data-focus]` no carril: `scale(1.04)` + `--afi-focus-glow`.
- **`.afi-btn`**: min-height 40px, raio 14px, material thin; hover `accent.tintSoft`; `-primary` `#2b63e0` → hover `#2457c9`; `-danger` texto `#ffc2c2`; `-sm` 32px/raio 10px. Transições 150 ms.
- **`.afi-step`**: raio 10px, 14px; `[aria-current=step]` fundo accent 30% + texto branco (10.93:1) + barra de luz à esquerda.
- **`.afi-table`**: `th` material thick (fixo/sticky), 13px; hover `tintSoft`; `[aria-selected]` `accent.tint` (13.16:1); wrap raio 14px.
- **`.afi-badge` / `.afi-b-*`**: cores `status.*`, fundo tint 14%, 12px; contorno a 40% em vez de `currentColor` cheio.
- **Foco** (`.afi *:focus-visible`): `2px solid var(--afi-ring)`, offset 3px, raio herdado; cartões/botões somam `--afi-focus-glow`.
- **`.afi-modal` / `.afi-drawer` / `.afi-tip`**: material thick, raio 28px (modal), `--afi-shadow-3`, 250 ms no drawer.
- **`.afi-hist/.afi-est/.afi-proj`**: passam a `text.accent` / `status.warning` / `status.projection`.

## 3. Riscos
- **Desempenho `backdrop-filter`**: custo cresce com área e blur. Limitar a ≤ 6 superfícies com blur visíveis; nunca em linhas de tabela nem em listas virtualizadas; `th` sticky usa fallback opaco se a tabela tiver > 200 linhas. Medir em portátil médio (Chrome Performance, alvo 60 fps no scroll).
- **Sem suporte / transparência reduzida**: `@supports not (backdrop-filter: blur(1px))` e `@media (prefers-reduced-transparency: reduce)` → `glass.*.fallback` opaco.
- **Reduced motion**: o bloco atual mantém-se; acrescentar `transform: none` no foco por escala e no carril (só muda cor/luz). Overshoot `ease-emph` apenas fora de reduced motion.
- **Contraste**: os rácios assumem o palco por trás. Material thin sobre gráficos ou imagens claras pode cair abaixo de AA → thin só sobre o palco; sobre conteúdo usar regular/thick. Não aplicar `dimRest` ao texto. `text.tertiary` não pode ir para tamanhos < 12px.
- **Densidade**: botões 40px e body 15px aumentam altura das páginas de formulário; rever quebra em 1280×720.
- **Impressão**: o bloco `@media print` mantém-se; garantir que nenhuma variável nova introduz fundos escuros no PDF.

## 4. Checklist (após aprovação do design)
- [ ] Variáveis `--afi-*` atualizadas num único commit; nenhuma classe renomeada (`grep -r "afi-" src/assessment` sem diferenças de nomes).
- [ ] Zero valores mágicos novos em `hub.css` fora do bloco de variáveis.
- [ ] Contraste revalidado no browser (axe/DevTools) sobre fundo real: texto ≥ 4.5:1, foco e controlos ≥ 3:1.
- [ ] Navegação só por teclado: anel visível em botão, step, tab, linha de tabela, input, modal.
- [ ] `prefers-reduced-motion` e `prefers-reduced-transparency` testados (emulação DevTools).
- [ ] Fallback sem `backdrop-filter` verificado (Firefox antigo / flag desligada).
- [ ] Performance: scroll da maior tabela a 60 fps; sem blur em linhas.
- [ ] `npm run build`, `tsc --noEmit` e testes existentes verdes; capturas antes/depois das páginas principais.
- [ ] Impressão/PDF inalterados.

# Direção de arte — Hub de Avaliação Financeira e Crowdfunding (Agoramoz)

> Estado: proposta G1 (imagem antes do sistema). Substitui visualmente os tokens `.afi` de `src/assessment/app/hub.css` sem mudar estrutura nem fluxo dos 34 passos.
> Referências de **linguagem** (não de marca): consola de jogos de nova geração e computação espacial em vidro. Nada de logótipos, nomes, ícones, sons ou ecrãs copiados.

## 1. Conceito e princípios
**Conceito:** «Um cockpit de vidro sobre um palco de luz: o processo em curso é a cena, os números são o instrumento, a decisão é humana.»

| # | Princípio | De onde vem | Regra aplicável |
|---|-----------|-------------|-----------------|
| P1 | **Vidro com profundidade** | computação espacial | Superfícies são material translúcido (3 espessuras) sobre o palco; profundidade por blur + sombra, nunca por bordas grossas. Realce superior de 1px. |
| P2 | **Legibilidade sobre o material** | computação espacial | Texto nunca assenta diretamente no palco: sempre sobre vidro ≥ nível 1 ou véu. Hierarquia por peso e tamanho, não por cor. |
| P3 | **Palco imersivo** | consola | Cada fase (Entrada · Modelo · Análise · Comité · Financiamento) tem um gradiente ambiente próprio que faz crossfade 400ms ao mudar de fase. |
| P4 | **Carril horizontal com foco** | consola | Processos e cenários em carril; o cartão em foco escala 1.04, ganha brilho exterior do acento e revela metadados. |
| P5 | **Hierarquia por luz** | consola | O elemento ativo é o mais luminoso do ecrã; o resto recua (opacidade/saturação). Um só foco luminoso por zona. |
| P6 | **Ornamentos flutuantes, cantos generosos** | computação espacial | Ações contextuais em barra flutuante (ornamento) presa ao painel; raios 12/20/28/999 coerentes com a espessura. |

## 2. Tokens (prefixo proposto `--afi-*`)
**Palco (fundo)**
- `--afi-stage-base: #070B16`
- `--afi-stage`: `radial-gradient(1100px 620px at 82% -8%, rgba(76,141,255,.22), transparent 62%), radial-gradient(900px 560px at -6% 108%, rgba(155,123,255,.14), transparent 60%), linear-gradient(180deg, #0A1020 0%, #070B16 100%)`
- Variante por fase: trocar só a 1.ª radial — Entrada `rgba(76,141,255,.22)` · Modelo `rgba(56,189,248,.20)` · Análise `rgba(155,123,255,.20)` · Comité `rgba(245,176,65,.16)` · Financiamento `rgba(52,211,153,.18)`.
- Véu de contraste sobre imagem/gradiente intenso: `linear-gradient(180deg, rgba(7,11,22,0) 0%, rgba(7,11,22,.72) 70%)`.

**Vidro (3 níveis)**
| Nível | Uso | Fill | Blur | Borda | Realce sup. | Sombra |
|---|---|---|---|---|---|---|
| `glass-1` fino | chips, linhas de tabela, ornamentos | `rgba(28,36,58,.48)` | `blur(16px) saturate(1.3)` | `1px rgba(255,255,255,.08)` | `inset 0 1px 0 rgba(255,255,255,.06)` | `0 2px 8px rgba(0,0,0,.24)` |
| `glass-2` regular | cartões, painéis | `rgba(28,36,58,.62)` | `blur(24px) saturate(1.4)` | `1px rgba(255,255,255,.10)` | `inset 0 1px 0 rgba(255,255,255,.08)` | `0 8px 24px rgba(0,0,0,.32)` |
| `glass-3` espesso | barra lateral, cabeçalho, modais, painel de decisão | `rgba(20,27,46,.78)` | `blur(40px) saturate(1.5)` | `1px rgba(255,255,255,.12)` | `inset 0 1px 0 rgba(255,255,255,.10)` | `0 24px 64px rgba(0,0,0,.45)` |
Fallback sem `backdrop-filter`: fill sólido `#141B2E` / `#18213A` / `#121829`. Hairlines internas: `rgba(255,255,255,.08)`.

**Texto** (contraste medido sobre `glass-2` composto ≈ `#17203A`)
- `--afi-text-1: #F2F5FB` (≈15:1) · `--afi-text-2: #B4C0D4` (≈8.8:1) · `--afi-text-3: #8A97AD` (≈5.4:1, mínimo AA para corpo) · desativado `#5E6A80` (só com ícone/estado redundante).

**Cor**
- Marca: `--afi-blue: #4C8DFF` · forte `#2F6BFF` (botão primário, texto branco ≈4.9:1) · suave `rgba(76,141,255,.16)`.
- Semânticas (texto/ícone · fundo suave): verde `#34D399` · `rgba(52,211,153,.14)` | âmbar `#F5B041` · `rgba(245,176,65,.14)` | vermelho `#FF6B6B` · `rgba(255,107,107,.14)` | roxo `#9B7BFF` · `rgba(155,123,255,.14)`. Cor nunca é o único sinal: sempre com ícone ou rótulo.

**Raios** `--afi-r-sm: 12px` (chips, inputs, linhas) · `--afi-r-md: 20px` (cartões) · `--afi-r-lg: 28px` (painéis, modais, palco) · `--afi-r-pill: 999px` (botões, badges, ornamentos).

**Espaçamento (escala 4)** `4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64`. Padding de cartão 20; de painel 24–32; gutter de grelha 24; margem de página 40.

**Tipografia — Inter** (`font-feature-settings: "cv11","ss01"`; números `tabular-nums`)
| Papel | Tamanho/entrelinha | Peso | Tracking |
|---|---|---|---|
| Display (valor-herói) | 48/52 | 600 | -0.02em |
| Hero de ecrã | 34/40 | 600 | -0.015em |
| Título | 22/28 | 600 | -0.01em |
| Secção | 15/20 | 600 | 0 |
| Corpo | 14/20 | 400 | 0 |
| Legenda / rótulo | 12/16 | 500 | +0.01em |
| Número KPI | 28/32 | 600 tabular | -0.01em |
| Número tabela | 13/20 | 500 tabular, alinhado à direita | 0 |

**Elevação e foco**
- Foco de cartão: `transform: translateY(-4px) scale(1.04)`; sombra `0 16px 40px rgba(0,0,0,.40), 0 0 0 1px rgba(76,141,255,.55), 0 0 32px rgba(76,141,255,.35)`.
- Foco de teclado (todos os controlos): anel `0 0 0 2px #070B16, 0 0 0 4px #4C8DFF` — sempre visível, nunca removido.
- Hover (rato): +4% de luminosidade do fill, sem escala.

**Movimento**
- Durações: micro 150ms (hover, toggle) · padrão 200ms (foco, cartões) · painel 250ms (entrada/saída). Crossfade de palco 400ms (única exceção, só opacidade).
- Easing: entrada `cubic-bezier(0.2, 0.8, 0.2, 1)` · saída `cubic-bezier(0.4, 0, 1, 1)` · mola de foco (Framer) `stiffness 300, damping 28`.
- `prefers-reduced-motion`: sem escala nem translação; apenas opacidade em 120ms; palco estático.

## 3. Ecrãs-chave para Figma (desktop 1440×900)
Moldura comum: barra lateral `glass-3` 280px (34 passos agrupados por fase, passo atual com barra de acento 3px), cabeçalho `glass-3` 64px (processo, fase, badge **Dados de demonstração**, notificações, utilizador). Área útil 1160×836, margem 40, grelha 12 colunas, coluna 72, gutter 24.

**(a) Passo 02 — Dashboard**
- Zonas: Palco (topo, 12 col × 280): nome do processo em foco em Hero 34, empresa e fase em `text-2`, gradiente da fase; botão primário «Continuar no passo NN» e secundário «Novo processo».
- Carril de processos (12 col × 200): cartões `glass-2` 264×168, r 20, gap 24; mostra empresa, setor, passo atual (x/34), barra de progresso, estado semântico. Em foco: escala 1.04 + brilho + linha extra (responsável, última atualização). Setas ←/→ movem foco; Enter abre; o foco não sai do carril com Tab até ao fim.
- KPIs (12 col, 4 × 3 col × 136): processos ativos, em comité, aprovados, valor em análise; Número KPI 28 tabular, delta com ícone ↑/↓ e cor semântica; mini-sparkline 1.5px.
- Rodapé (8 + 4 col): «Atividade recente» (lista `glass-1`) e «Alertas» (risco/prazo, ícone + rótulo).
- Estados: vazio (palco com convite a criar processo), carregamento (skeleton com shimmer ≤ 1.2s, desligado em movimento reduzido), erro (painel âmbar com ação «Tentar de novo»).

**(b) Passo 25 — Valuation**
- Zonas: Cabeçalho de passo (Hero 34 + descrição + chips de método DCF / Múltiplos, `glass-1`, pill).
- Painel-herói `glass-3` r 28 (8 col): Display 48 com valor central, por baixo **barra de intervalo** horizontal (mín–central–máx, marcador central em azul, faixa P25–P75 em azul suave) com rótulos tabulares; ao lado métricas em grelha 2×3 (WACC, g, EV/EBITDA, dívida líquida, equity value, desconto de iliquidez).
- Coluna lateral (4 col) `glass-2`: pressupostos-chave e ligações aos passos 17/18 (drivers, cenários) como ornamento flutuante.
- Tabela de sensibilidade (12 col): WACC (linhas) × g (colunas), 5×5, células `glass-1` 13/20 tabular; escala divergente vermelho↔verde a 14–28% de opacidade + valor sempre impresso; célula base contornada 1px azul. Foco de célula por setas com cruz de linha/coluna realçada; tooltip com fórmula.
- Estados: pressupostos incompletos (painel bloqueado com véu e lista do que falta), recalcular (valor anterior em `text-3` durante 200ms).

**(c) Passo 33 — Aprovação final**
- Zonas: Resumo (7 col) `glass-2`: decisão do comité (passo 31), estrutura de crowdfunding (passo 32), valor e intervalo do passo 25, riscos abertos.
- Checklist (7 col): itens `glass-1` 56px com estado (concluído ✓ verde, pendente ○ âmbar, bloqueante ✕ vermelho) + rótulo textual; item leva ao passo de origem.
- Painel de decisão (5 col, fixo à direita) `glass-3` r 28: título «Decisão humana», nome e função do decisor, campo de fundamentação obrigatório, três ações em pill — **Aprovar** (primário azul forte, ativo só com checklist completa), **Aprovar com condições** (secundário), **Rejeitar** (contorno vermelho). Confirmação em modal com resumo e irreversibilidade explícita.
- Estados: bloqueado (botões desativados + motivo por extenso), decisão registada (selo, data/hora, ligação à auditoria), foco inicial no primeiro item pendente.

## 4. Acessibilidade e o que não fazer
**Fazer**
- Contraste AA: corpo ≥ 4.5:1, números grandes e ícones ≥ 3:1, medido sobre o vidro composto, não sobre o fill isolado.
- Navegação total por teclado: setas em carris/tabelas, Enter abre, Esc volta e devolve o foco à origem; ordem de foco = ordem visual.
- Alvos ≥ 40×40px; estados nunca só por cor; `aria-live` para recálculos e decisões; `lang="pt-PT"`.
- Badge **«Dados de demonstração»** sempre visível no cabeçalho (âmbar suave + ícone), em todos os ecrãs e exportações.
- Respeitar `prefers-reduced-motion` e `prefers-reduced-transparency` (vidro → fill sólido).

**Não fazer**
- Animações em loop, parallax, partículas, autoplay, escala de foco > 6% ou durações > 250ms (exceto crossfade de palco).
- Copiar logótipos, nomes de produtos, glifos de comando, sons, ícones proprietários ou composições de ecrã das marcas de referência.
- Texto diretamente sobre gradiente/imagem sem vidro ou véu; vidro sobre vidro além de 2 camadas.
- Mais de um brilho de acento por zona; cor de marca para estados semânticos; bordas > 1px.
- Esconder a natureza de demonstração dos dados ou automatizar a decisão do passo 33.

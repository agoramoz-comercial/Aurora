# Aurora v4 «Console» — pré-visualização G0

Laboratório navegável: `/?lab=console` (as áreas reais não foram alteradas).

- **Motor de luz do palco:** WGSL em WebGPU (`src/components/aurora/console/ambient/field.wgsl`); se não houver WebGPU, GLSL em WebGL2 (`field.glsl`); se nada disso funcionar, gradiente CSS. A saída WGSL foi comparada píxel a píxel com a GLSL: são iguais.
- **Qualidade adaptativa:** se os frames passarem de ~25 ms, baixa a resolução; se mesmo assim não chegar, o campo fica estático e a interface volta aos 60 fps.
- **Movimento e transparência reduzidos:** o campo fica estático (`prefers-reduced-motion`, `data-reduce-motion`, `prefers-reduced-transparency`).
- **Herói 3D:** three.js 0.187 + @react-three/fiber 9.8. Carrega à parte (~245 KB gzip) e só quando aparece.
- **Informação em 4 níveis:**
  - N1 palco (herói);
  - N2 carril com foco;
  - N3 painel «Em foco»;
  - N4 detalhe técnico (Enter).
- **Teclado:** ← → mover · Enter abrir · Esc voltar · Ctrl ← → mudar de área.
- **Testes:** `?field=webgl2` ou `?field=css` forçam o motor de recurso.
- **Capturas:** feitas com WebGL2 (`00-inicio.jpg` … `12-definicoes.jpg`). O Chromium sem GPU não compõe canvas WebGPU nas capturas.
- **Linguagem visual:** inspirada em interfaces de consola; não usa marcas, ícones nem glifos da Sony.

## L1 · Fundação na Aurora real (`?design=v4`)

- **Ativar:** `/?design=v4`. A v3 continua por omissão e a v2 com `?design=v2`.
- **Shell:** `src/components/aurora/console/ConsoleShell.tsx`, escolhido em `DashboardShell.tsx`.
  - Fundo `AmbientField` com a luz da área (`console/palette.ts`).
  - Início com mosaicos das 12 áreas: foco no 1.º cartão e contador «n de 12».
  - Faixa N1 («Área n de 12», nome e propósito) por cima da área real, sem a alterar.
- **Tokens v4:** bloco `[data-design="v3"][data-console="v4"]` em `src/styles.css`, com o conjunto CodeForge. Só muda valores, não regras.
- **Teclado:** ← → mover · Enter abrir · Esc Início · Alt ← → mudar de área · ⌘K pesquisar.
  - Esc numa janela aberta (ex.: ⌘K) fecha só a janela: o atalho é tratado na fase de captura.
- **Telemóvel:** cabeçalho compacto, barra de áreas em baixo (com safe-area), sem atalhos de teclado e carril com deslize.
- **Componentes partilhados:** `console/parts.tsx` (`HintsBar`, `HeroMetric`, `DetailPanel` / `DetailSheet`, `TechDrawer`, `AreaTiles`, `BottomAreaBar`, `Sheet`).
  - Opções novas e opcionais em componentes v3: `Rail` (`snap`, `autoFocus`) e `TopBar` (`lead`). Sem elas, a v3 fica igual.
- **Verificação:** `BASE=… OUT=… AXE=…/axe.min.js node scripts/console/shots.cjs all`. Resultados:
  - 12 áreas em v3, v4 e telemóvel: 0 erros e 0 scroll horizontal;
  - axe sem falhas graves no Início v4 nem em Operadores;
  - userflow de 12 passos sem achados;
  - v3 com diferença de 0,06–0,16 % (ruído de animação).
- **Capturas:** `userflow-l1/`.

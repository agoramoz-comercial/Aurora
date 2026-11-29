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

# Brief — Notícias v4: herói cinematográfico + rails

Missão: `noticias_v4_hero_cinematico_rails`. Âmbito: área Notícias (`home`) no shell v4 (`ConsoleShell`). A v3 (`?design=v3`) não muda.

## Problema
A área Notícias v4 empilha hoje um resumo (L2) e o espaço de trabalho clássico. A notícia mais importante não domina o ecrã e a navegação entre grupos de notícias exige scroll da página inteira.

## Objetivo
Um palco com uma notícia em destaque (herói) e filas horizontais de notícias, no padrão «herói + rails» da referência. Da referência usa-se só a estrutura: nenhum logótipo, título, poster ou texto dela.

## Dados (só reais)
| Elemento | Fonte em `src/data/newsData.ts` |
|---|---|
| Herói | `primaryNews` com o maior `impactScore`: `headline`, `summary`, `image` (com crédito), `ticker`, `priceChange`, `attentionLevel` |
| «Continuar a ler» | `primaryNews` por `minutesAgo` crescente |
| «Top 10 por impacto» | `primaryNews` por `impactScore` decrescente (10 itens) |
| «Por ativo da carteira» | `primaryNews` agrupadas por `ticker` |
| «Secundárias» | `secondaryNews` |
| Barra de progresso | `impactScore / 100`, cor por tom (`critical` → risco, `high` → atenção) |

## Critérios de aceitação
1. O painel mantém o tamanho e a moldura do shell v4. A página não ganha scroll horizontal (0 px a 1440, 1024 e 390).
2. O scroll é feito dentro do painel. O herói colapsa de 100 % para 40 % da altura, com parallax e fade, e as filas encaixam (snap) por fila.
3. Teclado: ← → dentro da fila, ↑ ↓ entre filas, Enter abre o detalhe (N3/N4), Esc fecha. A notícia focada passa a ser a do herói.
4. Telemóvel: o herói ocupa 56vh, as filas deslizam com o dedo e o detalhe abre como folha inferior.
5. Com `prefers-reduced-motion`, não há parallax nem animações de colapso.
6. Cada número visível é rastreável a `newsData.ts`, e cada foto mostra o crédito e a licença.
7. Verificação:
   - `tsc` e `vite build` passam;
   - `shots.cjs all` dá 0 erros, 0 overflow e 0 falhas axe graves;
   - a diferença de pixels na v3 fica abaixo de 0,2 %;
   - o scroll não tem *long tasks* acima de 50 ms.
8. O espaço de trabalho clássico continua acessível («Ver todas as notícias»).

## Gates
- Gate 1: wireframe aprovado antes de qualquer código.
- Gate 2: userflow clique a clique aprovado antes do commit final.
- Sem deploy sem ordem explícita.

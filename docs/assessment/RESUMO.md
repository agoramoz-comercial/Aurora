# Resumo — Assessment Hub (wireframes navegáveis)

**O que é:** protótipo navegável dos 34 passos do processo, desde o login até à decisão humana, ao relatório de crowdfunding e à monitorização. Serve para validar a experiência antes de construir os motores definitivos (OCR, IA, benchmark real).

**Onde ver:** `/assessment/01-login` (palavra-passe `demo`, código MFA `123456`). O mapa dos 34 ecrãs está em `/assessment/mapa`.

**O que já funciona**

- Os 34 ecrãs, com navegação passo a passo, stepper, botões anterior/seguinte e estado mantido ao voltar atrás.
- Gates que bloqueiam o avanço quando há erro crítico, por exemplo: inventário mal extraído, conta por esclarecer, crescimento terminal ≥ WACC, votos em falta, decisão por registar.
- Modelo financeiro coerente com 3 demonstrações (histórico 2023–2025, estimativa 2026, projeção 2027–2030), 19 indicadores, 3 cenários, valuation, stress tests.
- 8 perfis com permissões diferentes, segregação de funções e registo de auditoria de cada ação.
- Decisão final sempre humana, com justificação, condições e assinatura.
- Relatório com 31 secções; exportação para Word e impressão para PDF.

**O que é só demonstração**

- Empresa, documentos, pares de benchmark e dados de mercado são fictícios e estão assinalados em todos os ecrãs.
- OCR, extração, envio de pedidos ao cliente e assinatura eletrónica são simulados.
- O comité é formado por papéis analíticos; não há participação de firmas, universidades ou pessoas reais.

**Qualidade verificada:** testes automáticos percorrem o processo completo (34 passos, gates, permissões, exportação) sem erros; sem scroll horizontal em telemóvel.

**Próximo passo recomendado:** sessões de validação com utilizadores de cada perfil e, depois, backend seguro (autenticação, documentos, motor financeiro no servidor) antes da IA.

Detalhe completo: [README.md](README.md).

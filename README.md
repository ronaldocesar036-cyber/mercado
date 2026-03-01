# Viveza Pricing Intelligence (MVP)

Plataforma web para comparação de preços entre a revenda e o mercado (nacional, estadual, regional), com recomendações de pricing explicáveis em pt-BR.

## 1) Resumo executivo do produto
O MVP entrega uma operação ponta a ponta para o time de compras/comercial: entrada manual ou por planilha (`.xls/.xlsx`), coleta por conectores (mock plugável), cálculo de referências de mercado, comparativo por item, recomendação inteligente e exportação executiva (Excel/PDF). A interface é focada em produtividade (poucos cliques, feedback de processamento e tabela analítica com status). O desenho técnico prioriza evolução para produção com separação entre UI, API, motor de cálculo, motor de recomendação, camada de conectores e persistência.

## 2) Arquitetura proposta (diagrama textual)

```txt
[Frontend Next.js (App Router)]
  -> /api/import (upload/preview xls/xlsx)
  -> /api/analyze (orquestra pipeline)
  -> /api/export/xlsx | /api/export/pdf

[Backend API Next.js]
  -> Importer (xlsx/xls parsing + validação)
  -> Connectors Engine (coleta por fonte, arquitetura plugável)
  -> Pricing Engine (outlier, agregações nacional/estadual/regional)
  -> Recommendation Engine (regras + prompt interno)
  -> Storage (in-memory MVP; evoluir para PostgreSQL)

[Evolução produção]
  -> Queue/Jobs (Redis + Worker)
  -> PostgreSQL (histórico, auditoria, configurações)
  -> Observabilidade (logs estruturados + métricas)
```

## 3) Modelo de dados principal
- `InputItem`: código de fábrica, preço bruto.
- `MarketOffer`: evidência de coleta (fonte, URL, preço, data/hora, localidade, confiança).
- `AnalysisConfig`: thresholds e parâmetros ajustáveis.
- `PriceStats`: médias, mediana, min/max, dispersão, volume de ofertas.
- `Comparison`: diferenças em R$ e % vs referências.
- `Recommendation`: ação, faixa sugerida, justificativa, confiança e risco.
- `AnalysisResult`: lote completo + resumo executivo.

## 4) Fluxo do usuário (UX)
1. Usuário acessa dashboard e informa itens manualmente OU importa planilha.
2. Sistema mostra preview, avisos (faltantes/duplicados) e itens finais.
3. Usuário configura estado/região e thresholds (admin).
4. Executa análise (processamento assíncrono simulável).
5. Visualiza resumo executivo + tabela analítica por item.
6. Exporta resultados em Excel e PDF.

## 5) Especificação funcional
### MVP
- Input manual + upload `.xls/.xlsx`.
- Normalização de preço (vírgula/ponto), validação e deduplicação.
- Coleta por conectores (mock) com armazenamento de evidências.
- Cálculos nacional/estadual/regional + outlier.
- Recomendação por regras com linguagem de negócio.
- Exportação Excel/PDF.

### Roadmap v2
- Conectores reais por revenda/marketplace com compliance por fonte.
- Fila assíncrona com progresso em tempo real.
- Autenticação persistida (JWT/sessão), RBAC completo.
- Histórico em PostgreSQL + trilha de auditoria.
- IA com LLM externo e prompt chain com guardrails.

## 6) Plano técnico de implementação (sprints)
- **Sprint 1**: setup plataforma, input manual, importação planilha, validação.
- **Sprint 2**: conectores, cálculo comparativo, status e filtros.
- **Sprint 3**: recomendação IA híbrida (regras + prompt), exportações.
- **Sprint 4**: auth, observabilidade, fila assíncrona, hardening produção.

## 7) Código inicial
Estrutura real implementada:
- `app/` frontend + rotas API.
- `lib/` domínio (tipos, importação, pricing, recomendação, coleta, storage).
- `docs/` exemplo de relatório.

## 8) Telas principais implementadas
- Login simples (`/login`) com perfil admin/analista.
- Dashboard principal (`/`) com:
  - input manual;
  - upload planilha;
  - tabela de itens;
  - painel admin de thresholds;
  - resumo executivo;
  - tabela analítica.

## 9) APIs implementadas
- `POST /api/import`
- `POST /api/analyze`
- `GET /api/export/xlsx?id=...`
- `GET /api/export/pdf?id=...`

## 10) Importação de planilha
- Suporte `.xls/.xlsx` via `xlsx`.
- Coluna A código, coluna B preço.
- Preview + avisos de erros e duplicidade.

## 11) Módulo comparativo
- Cálculo de média nacional/estadual/regional.
- min/max/mediana/desvio padrão/contagem.
- diferença absoluta e percentual vs referências.
- classificação de status (`muito_abaixo` a `muito_acima`).

## 12) Módulo IA
- Motor híbrido com regras configuráveis + `internalPrompt` para evolução LLM.
- Recomendação por item: ação, faixa sugerida, justificativa, confiança, risco.
- Resumo executivo consolidado por lote.

## 13) Exemplo de relatório
Ver `docs/exemplo-relatorio.md`.

## 14) Execução local
```bash
npm install
npm run dev
```
Acesse `http://localhost:3000`.

## 15) Checklist produção/compliance
- [ ] Validar ToS/robots por fonte antes de scraping.
- [ ] Priorizar APIs oficiais e feeds onde disponíveis.
- [ ] Rate limiting/retry/timeout por conector.
- [ ] Auditar origem de dado e timestamp de coleta.
- [ ] Implementar LGPD (base legal, minimização, retenção, exclusão).
- [ ] Segredos apenas via env vars.
- [ ] Logs estruturados + métricas + alertas.
- [ ] Testes de carga em lotes altos.

## Suposições
- Conectores reais foram substituídos por mock determinístico para MVP executável offline.
- Exportação PDF está em formato textual (`Content-Type: application/pdf`) para manter dependência leve no MVP.

# Analytics de Vendas

Trabalho final da disciplina de Integração Contínua. Uma SPA de analytics de vendas construída sobre dados pré-processados de um banco relacional, com pipeline completo de CI/CD: qualidade, testes, segurança, build, deploy e monitoramento automatizados.

> ⚠️ Os dados exibidos são uma cópia **anonimizada** de uma base de testes (nomes, e-mails e documentos são fictícios, gerados com o domínio `@example.com`). Nenhum dado real de cliente é exposto nesta aplicação.

## 1. Sobre o projeto

A proposta do trabalho é demonstrar, na prática, todo o fluxo de integração contínua estudado na disciplina — e não construir um sistema complexo. Por isso, a aplicação é propositalmente simples: um dashboard de analytics que lê dados pré-processados de um data warehouse e os apresenta em gráficos e tabelas.

O verdadeiro "produto" entregue é o **processo**: Git com branches e Pull Requests, pipeline de CI/CD no GitHub Actions, qualidade de código, testes automatizados com cobertura, segurança (SAST, dependências, secrets), build de artefato, deploy automatizado no GitHub Pages e monitoramento pós-deploy.

## 2. Serviço proposto

É uma plataforma de analytics de vendas: a SPA consome um conjunto de agregações pré-calculadas (vendas, produtos, clientes, vendedores, lojas e regiões) e apresenta:

- KPIs gerais de negócio (faturamento, lucro, ticket médio, clientes, produtos, lojas, vendedores);
- evolução mensal de faturamento;
- curva ABC de produtos;
- ranking de vendedores, lojas e clientes;
- distribuição geográfica de vendas por UF.

A interface já possui espaços reservados para anúncios/conteúdo patrocinado (landing page e páginas internas do painel), compatíveis com um eventual modelo de monetização.

## 3. Funcionalidades

| Página | Funcionalidade |
|---|---|
| Início | Tela inicial pública, com botão de acesso que direciona ao login |
| Login | Autenticação obrigatória para acessar o painel |
| Visão geral | KPIs gerais, faturamento mensal (linha) e faturamento por categoria (barras) |
| Produtos | Ranking Top 100 com **curva ABC**, busca por produto/categoria, distribuição ABC (donut) |
| Vendas | Ranking de vendedores, faturamento por região (UF do cliente), tabela de lojas |
| Clientes | Ranking Top 50 clientes, busca por cliente/ramo |

Toda a navegação acontece client-side (SPA com `react-router-dom`, `HashRouter`), sem recarregar a página.

### Acesso (login de teste)

O acesso ao painel exige login. Não há backend de autenticação real — é uma simulação apenas no client (`src/lib/auth.ts`), usada para demonstrar o fluxo **tela inicial → login → painel**, já que todos os dados exibidos já são públicos e estáticos.

```
e-mail: admin@analytics_vendas.com
senha:  !Qwerty
```

## 4. Tecnologias utilizadas

- **React 19 + TypeScript + Vite** — SPA
- **react-router-dom** (`HashRouter`) — roteamento client-side
- **Recharts** — gráficos
- **Vitest + Testing Library** — testes unitários/componentes
- **Playwright** — testes end-to-end
- **ESLint + typescript-eslint** — lint
- **MySQL 8 + `mysql2`** — origem dos dados (ETL local, fora do runtime da SPA)
- **GitHub Actions** — CI/CD, CodeQL, monitoramento agendado
- **Docker + Nginx** (bônus) — containerização

## 5. Arquitetura da aplicação

```
Banco de dados relacional (local)
        │  npm run etl  (mysql2 + queries de agregação)
        ▼
src/data/*.json  (agregações estáticas, versionadas no repositório)
        │  import estático (bundle time)
        ▼
SPA React/Vite  →  build (dist/)  →  GitHub Pages
```

A SPA **nunca** acessa o banco de dados em tempo de execução. Um script de ETL (`etl/export.ts`) roda localmente, conecta no banco, executa as agregações de negócio e grava o resultado como JSON estático em `src/data/`. Esses arquivos são importados diretamente pelo código React (`src/lib/data.ts`) e embutidos no bundle de produção — por isso o deploy final não depende de nenhum banco de dados online.

Os dados de origem são uma cópia local de uma base de testes já anonimizada, usada apenas para gerar os arquivos estáticos consumidos pela SPA.

## 6. Estratégia de branches e versionamento

Fluxo baseado em **GitHub Flow**:

- `main` — sempre estável e implantável; protegida, só recebe merges via Pull Request com o pipeline de CI verde.
- `feat/<descrição>` — novas funcionalidades.
- `fix/<descrição>` — correções de bugs.
- `chore/<descrição>` — manutenção (dependências, configuração, CI).

Todo o trabalho é feito em branches curtas a partir de `main`, com Pull Request para revisão e para que o pipeline de CI valide a mudança antes do merge. A proteção da `main` é aplicada de verdade por um **ruleset** do GitHub (**Settings → Rules**), que exige Pull Request e os status checks do CI passando antes de liberar o merge, além de bloquear force-push e deleção da branch. O histórico de commits e PRs é uma das evidências da evolução incremental do projeto ao longo do semestre.

## 7. Pipeline CI/CD

Workflow principal: [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

```
Commit/PR → Dependências (npm audit) → Qualidade (lint + typecheck) → Secret scanning
          → Testes (Vitest + cobertura) → Build (Vite) → E2E (Playwright) → Deploy (GitHub Pages)
```

- Disparado em `push` e `pull_request` para `main`.
- Cada etapa é um job independente, com dependências (`needs`) entre eles — uma falha em qualidade, segurança, testes ou e2e **interrompe o pipeline** e impede o deploy.
- O deploy (`job: deploy`) só roda em `push` direto para `main` (nunca em PRs de outras branches), e só depois que o build e os testes e2e passarem.

Workflows complementares:

- [`codeql.yml`](.github/workflows/codeql.yml) — SAST (CodeQL), também agendado semanalmente.
- [`monitoramento.yml`](.github/workflows/monitoramento.yml) — health check pós-deploy (ver seção 13).
- [`docker.yml`](.github/workflows/docker.yml) — build/push da imagem Docker (bônus).

## 8. Testes automatizados

- **Unitários:** `src/lib/format.test.ts`, `etl/abc.test.ts` (classificação da curva ABC).
- **Componentes:** `src/components/KpiCard.test.tsx`, `src/pages/Dashboard.test.tsx`, `src/pages/Produtos.test.tsx` (busca/filtro), `src/App.test.tsx` (navegação entre rotas).
- **End-to-end (Playwright):** [`e2e/navegacao.spec.ts`](e2e/navegacao.spec.ts) — sobe a build de produção localmente e valida landing page, login, navegação, busca e logout em um navegador real. Roda no job `e2e` do CI (gate obrigatório antes do deploy); localmente requer `npx playwright install chromium`.

```bash
npm run test       # Vitest (unitário + componentes)
npm run coverage   # Vitest com relatório de cobertura
npm run test:e2e   # Playwright (build + preview + navegador real)
```

## 9. Qualidade de código

- **Lint:** ESLint (`eslint.config.js`) com `typescript-eslint`, `eslint-plugin-react-hooks` e `eslint-plugin-react-refresh`.
- **Análise estática de tipos:** `tsc -b` (strict mode, `noUnusedLocals`, `noFallthroughCasesInSwitch` etc.), cobrindo `src/`, `etl/` e `e2e/`.
- **Critério automatizado de qualidade:** limiar mínimo de cobertura de testes configurado em `vitest.config.ts` (`coverage.thresholds`) — o pipeline falha se a cobertura cair abaixo do limite.

```bash
npm run lint
npm run typecheck
```

## 10. Segurança

| Mecanismo | Ferramenta | Onde |
|---|---|---|
| Análise de dependências | `npm audit --audit-level=high` | job `dependencias` no CI |
| Atualização de dependências / supply chain | Dependabot (`npm` e `github-actions`) | [`.github/dependabot.yml`](.github/dependabot.yml) |
| SAST | CodeQL | [`codeql.yml`](.github/workflows/codeql.yml) |
| Secret scanning | Gitleaks | job `secret-scanning` no CI |
| Uso de secrets/variáveis | `.env` (local, nunca commitado) + `secrets`/`vars` do GitHub Actions | `.env.example`, workflows |
| Ausência de credenciais no código | Credenciais do MySQL só existem no `.env` local do ETL; a SPA publicada não contém nenhuma credencial | `etl/db.ts` |

As ferramentas foram escolhidas por serem **gratuitas em repositórios públicos** e nativas do ecossistema GitHub (CodeQL, Dependabot) ou amplamente adotadas no mercado (Gitleaks, `npm audit`), evitando dependência de serviços pagos.

## 11. Build e artefatos

```bash
npm run build
```

Executa `tsc -b` (verificação de tipos) seguido de `vite build`. O artefato gerado é a pasta `dist/`, contendo HTML, CSS e JS já minificados e com *code-splitting* por página (`React.lazy`). Esse artefato é:

1. gerado no job `build` do CI e publicado como *workflow artifact* (`actions/upload-artifact`) para consulta/depuração;
2. gerado novamente no job `deploy` e publicado no GitHub Pages via `actions/upload-pages-artifact` + `actions/deploy-pages`.

Os dados do dashboard (`src/data/*.json`) já estão **embutidos no bundle** — não existe chamada de rede para obtê-los em produção.

## 12. Deploy

Deploy automatizado para **GitHub Pages**, executado pelo job `deploy` do [`ci.yml`](.github/workflows/ci.yml) a cada push em `main`.

URL pública: `https://edsonmattos.github.io/analytics-vendas-dw/`

> Antes do primeiro deploy, habilite GitHub Pages em **Settings → Pages → Source: GitHub Actions**.

## 13. Monitoramento e observabilidade

Workflow [`monitoramento.yml`](.github/workflows/monitoramento.yml), independente do pipeline de CI/CD:

```
GitHub Actions (cron */30 min) → GET na URL pública → valida status HTTP e conteúdo → sucesso/falha
```

- Roda a cada 30 minutos (`schedule: cron`) e também sob demanda (`workflow_dispatch`).
- Lê a URL publicada na variável de repositório `APP_URL` (**Settings → Secrets and variables → Actions → Variables**).
- Em caso de falha (status HTTP fora de `2xx/3xx` ou conteúdo inesperado), abre automaticamente uma **GitHub Issue** com o link da execução; quando a aplicação volta a responder, a issue é comentada e fechada automaticamente.
- O histórico de execuções fica disponível na aba **Actions** do repositório — essa é a evidência apresentada no vídeo.

Essa separação é intencional: o pipeline de **CI/CD** valida se uma *nova versão* pode ser entregue; o **monitoramento** valida, de forma independente e recorrente, se a *versão já publicada* continua no ar.

## 14. Docker (opcional — bônus)

- [`Dockerfile`](Dockerfile): build multi-stage — estágio 1 compila a SPA (`node:24-alpine`), estágio 2 serve o `dist/` com `nginx:1.27-alpine`.
- [`nginx.conf`](nginx.conf): fallback de rota para `index.html` (SPA) e cache para assets estáticos.
- [`docker.yml`](.github/workflows/docker.yml): builda a imagem, roda um *smoke test* (`curl` no container) e publica em `ghcr.io/<repositório>` a cada push em `main`.

```bash
docker build -t analytics-vendas .
docker run -p 8080:80 analytics-vendas
# http://localhost:8080
```

## 15. Evidências

- **Pipeline:** aba *Actions* do repositório — execuções de `CI/CD`, `CodeQL`, `Monitoramento da aplicação` e `Docker`.
- **Cobertura de testes:** artifact `cobertura` publicado pelo job `testes` em cada execução do CI.
- **Monitoramento:** execuções agendadas do workflow `monitoramento.yml` e, se houver, issues abertas/fechadas automaticamente com a label `monitoramento`.
- **Vídeo de apresentação:** (link a adicionar na entrega do Moodle).

---

## Como rodar localmente

```bash
npm install
npm run dev        # http://localhost:5173
```

### Regenerar os dados do dashboard (opcional)

Requer um MySQL local com uma cópia anonimizada e reduzida da base de origem (tabelas de vendas, produtos, clientes, vendedores, lojas e endereços).

```bash
cp .env.example .env   # preencha as credenciais do seu MySQL local
npm run etl             # gera src/data/*.json a partir do banco
```

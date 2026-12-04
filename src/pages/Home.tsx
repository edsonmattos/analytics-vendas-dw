import { useNavigate } from "react-router-dom";
import { estaAutenticado } from "../lib/auth";
import { AdSlot } from "../components/AdSlot";

const RECURSOS = [
  {
    titulo: "KPIs gerais do negócio",
    descricao: "Faturamento, lucro, ticket médio, clientes, produtos e lojas, consolidados em um único painel.",
  },
  {
    titulo: "Curva ABC de produtos",
    descricao: "Classificação automática do catálogo em A, B e C a partir do faturamento acumulado.",
  },
  {
    titulo: "Ranking de vendedores e lojas",
    descricao: "Compare performance de vendas e lucro entre equipes e unidades.",
  },
  {
    titulo: "Distribuição regional",
    descricao: "Visualize a concentração de vendas por estado e identifique oportunidades.",
  },
];

export function Home() {
  const navigate = useNavigate();
  const autenticado = estaAutenticado();

  function irParaApp() {
    navigate(autenticado ? "/painel" : "/login");
  }

  return (
    <div className="landing">
      <header className="landing-header">
        <span className="landing-brand">Analytics de Vendas</span>
        <button type="button" className="landing-header-cta" onClick={irParaApp}>
          {autenticado ? "Ir para o painel" : "Entrar"}
        </button>
      </header>

      <section className="landing-hero">
        <span className="landing-badge">Trabalho final · Integração Contínua</span>
        <h1 className="landing-title">Decisões de vendas guiadas por dados, em tempo real</h1>
        <p className="landing-subtitle">
          Uma plataforma de analytics que transforma vendas, produtos, clientes e vendedores em
          indicadores prontos para decisão — com curva ABC, ranking de performance e distribuição
          geográfica.
        </p>
        <div className="landing-hero-actions">
          <button type="button" className="login-button" onClick={irParaApp}>
            {autenticado ? "Ir para o painel" : "Acessar o painel"}
          </button>
          {!autenticado && <span className="landing-hero-hint">Login necessário para visualizar os dados.</span>}
        </div>
      </section>

      <section className="landing-features">
        {RECURSOS.map((recurso) => (
          <div className="feature-card" key={recurso.titulo}>
            <h3>{recurso.titulo}</h3>
            <p>{recurso.descricao}</p>
          </div>
        ))}
      </section>

      <div className="landing-ad-slot">
        <AdSlot />
      </div>

      <footer className="landing-footer">
        <p>
          Projeto acadêmico da disciplina de Integração Contínua: SPA em React/TypeScript com pipeline
          de CI/CD, testes com cobertura, análise de qualidade, segurança e deploy automatizado.
        </p>
      </footer>
    </div>
  );
}

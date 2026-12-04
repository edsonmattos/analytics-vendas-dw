import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { meta } from "../lib/data";
import { sair } from "../lib/auth";

const links = [
  { to: "/painel", label: "Visão geral" },
  { to: "/painel/produtos", label: "Produtos" },
  { to: "/painel/vendas", label: "Vendas" },
  { to: "/painel/clientes", label: "Clientes" },
];

export function Layout() {
  const navigate = useNavigate();

  function handleSair() {
    sair();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-title">Analytics de Vendas</span>
        </div>
        <nav className="nav-list">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/painel"}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          Dados atualizados em {new Date(meta.geradoEm).toLocaleDateString("pt-BR")}
          <br />
          <button type="button" className="logout-button" onClick={handleSair}>
            Sair
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

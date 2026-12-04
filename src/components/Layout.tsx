import { NavLink, Outlet } from "react-router-dom";
import { meta } from "../lib/data";

const links = [
  { to: "/", label: "Visão geral" },
  { to: "/produtos", label: "Produtos" },
  { to: "/vendas", label: "Vendas" },
  { to: "/clientes", label: "Clientes" },
];

export function Layout() {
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
              end={link.to === "/"}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          Dados atualizados em {new Date(meta.geradoEm).toLocaleDateString("pt-BR")}
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

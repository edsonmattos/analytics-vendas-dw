import { Suspense, lazy } from "react";
import { HashRouter, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { RequireAuth } from "./components/RequireAuth";
import { Login } from "./pages/Login";
import { Home } from "./pages/Home";

const Dashboard = lazy(() => import("./pages/Dashboard").then((m) => ({ default: m.Dashboard })));
const Produtos = lazy(() => import("./pages/Produtos").then((m) => ({ default: m.Produtos })));
const Vendas = lazy(() => import("./pages/Vendas").then((m) => ({ default: m.Vendas })));
const Clientes = lazy(() => import("./pages/Clientes").then((m) => ({ default: m.Clientes })));

export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="painel" element={<RequireAuth />}>
            <Route element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="produtos" element={<Produtos />} />
              <Route path="vendas" element={<Vendas />} />
              <Route path="clientes" element={<Clientes />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </HashRouter>
  );
}

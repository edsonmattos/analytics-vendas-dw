import { useMemo, useState } from "react";
import { AdSlot } from "../components/AdSlot";
import { SectionCard } from "../components/SectionCard";
import { formatCurrency, formatDate, formatNumber } from "../lib/format";
import { topClientes } from "../lib/data";

export function Clientes() {
  const [busca, setBusca] = useState("");

  const clientesFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return topClientes;
    return topClientes.filter(
      (c) => c.cliente.toLowerCase().includes(termo) || c.ramo.toLowerCase().includes(termo),
    );
  }, [busca]);

  return (
    <>
      <header className="page-header">
        <h1 className="page-title">Clientes</h1>
        <p className="page-subtitle">Top 50 clientes por faturamento (DM_PESSOA)</p>
      </header>

      <AdSlot />

      <SectionCard
        title="Ranking de clientes"
        hint={`${formatNumber(topClientes.length)} clientes listados`}
        action={
          <input
            className="search-input"
            placeholder="Buscar cliente ou ramo..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            aria-label="Buscar cliente"
          />
        }
      >
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Ramo</th>
                <th className="text-right">Compras</th>
                <th className="text-right">Faturamento</th>
                <th>Última compra</th>
              </tr>
            </thead>
            <tbody>
              {clientesFiltrados.map((c) => (
                <tr key={c.cliente}>
                  <td>{c.cliente}</td>
                  <td>{c.ramo}</td>
                  <td className="text-right">{formatNumber(c.numeroCompras)}</td>
                  <td className="text-right">{formatCurrency(c.valorTotal)}</td>
                  <td>{formatDate(c.ultimaCompra)}</td>
                </tr>
              ))}
              {clientesFiltrados.length === 0 && (
                <tr>
                  <td colSpan={5} className="section-hint">
                    Nenhum cliente encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </>
  );
}

import { useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { SectionCard } from "../components/SectionCard";
import { formatCurrency, formatNumber, formatPercent } from "../lib/format";
import { topProdutos } from "../lib/data";
import type { ClasseAbc } from "../types/analytics";

const ABC_COLORS: Record<ClasseAbc, string> = {
  A: "#3ecf8e",
  B: "#f0b429",
  C: "#f06a6a",
};

export function Produtos() {
  const [busca, setBusca] = useState("");

  const produtosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return topProdutos;
    return topProdutos.filter(
      (p) => p.produto.toLowerCase().includes(termo) || p.categoria.toLowerCase().includes(termo),
    );
  }, [busca]);

  const distribuicaoAbc = useMemo(() => {
    const contagem: Record<ClasseAbc, number> = { A: 0, B: 0, C: 0 };
    for (const p of topProdutos) contagem[p.classeAbc] += 1;
    return (["A", "B", "C"] as ClasseAbc[]).map((classe) => ({ classe, quantidade: contagem[classe] }));
  }, []);

  return (
    <>
      <header className="page-header">
        <h1 className="page-title">Produtos</h1>
        <p className="page-subtitle">Curva ABC calculada pelo percentual acumulado de faturamento</p>
      </header>

      <div className="grid-2">
        <SectionCard
          title="Top 100 produtos por faturamento"
          hint="Classe A = 80% do faturamento acumulado, B = até 95%, C = restante"
          action={
            <input
              className="search-input"
              placeholder="Buscar produto ou categoria..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              aria-label="Buscar produto"
            />
          }
        >
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Categoria</th>
                  <th className="text-right">Faturamento</th>
                  <th className="text-right">% acumulado</th>
                  <th>Classe</th>
                </tr>
              </thead>
              <tbody>
                {produtosFiltrados.map((p) => (
                  <tr key={p.produto}>
                    <td>{p.produto}</td>
                    <td>{p.categoria}</td>
                    <td className="text-right">{formatCurrency(p.valorTotal)}</td>
                    <td className="text-right">{formatPercent(p.percentualAcumulado)}</td>
                    <td>
                      <span className={`badge badge-${p.classeAbc}`}>{p.classeAbc}</span>
                    </td>
                  </tr>
                ))}
                {produtosFiltrados.length === 0 && (
                  <tr>
                    <td colSpan={5} className="section-hint">
                      Nenhum produto encontrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard title="Distribuição por classe ABC" hint={`${formatNumber(topProdutos.length)} produtos no ranking`}>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={distribuicaoAbc}
                dataKey="quantidade"
                nameKey="classe"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={2}
              >
                {distribuicaoAbc.map((d) => (
                  <Cell key={d.classe} fill={ABC_COLORS[d.classe]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "#151c2c", border: "1px solid #232d41" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="kpi-grid" style={{ marginTop: 8 }}>
            {distribuicaoAbc.map((d) => (
              <div className="kpi-card" key={d.classe}>
                <p className="kpi-label">Classe {d.classe}</p>
                <p className="kpi-value" style={{ color: ABC_COLORS[d.classe] }}>
                  {formatNumber(d.quantidade)}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </>
  );
}

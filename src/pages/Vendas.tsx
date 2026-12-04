import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { SectionCard } from "../components/SectionCard";
import { formatCurrency, formatCurrencyCompact, formatNumber } from "../lib/format";
import { vendasPorLoja, vendasPorRegiao, vendasPorVendedor } from "../lib/data";

export function Vendas() {
  const topVendedores = vendasPorVendedor.slice(0, 10);

  return (
    <>
      <header className="page-header">
        <h1 className="page-title">Vendas</h1>
        <p className="page-subtitle">Desempenho por loja, vendedor e região do cliente</p>
      </header>

      <div className="grid-2">
        <SectionCard title="Top 10 vendedores" hint="Ranking por faturamento (DM_VENDEDOR)">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={topVendedores} layout="vertical" margin={{ left: 24 }}>
              <CartesianGrid stroke="#232d41" horizontal={false} />
              <XAxis type="number" tickFormatter={(v: number) => formatCurrencyCompact(v)} stroke="#8a93a6" fontSize={12} />
              <YAxis type="category" dataKey="vendedor" stroke="#8a93a6" fontSize={11} width={140} />
              <Tooltip
                formatter={(value: number) => formatCurrency(value)}
                contentStyle={{ background: "#151c2c", border: "1px solid #232d41" }}
              />
              <Bar dataKey="valorTotal" fill="#4f8cff" radius={[0, 4, 4, 0]} name="Faturamento" />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>

        <SectionCard title="Faturamento por região (UF do cliente)" hint="Endereço do cliente (DM_ENDERECO)">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={vendasPorRegiao}>
              <CartesianGrid stroke="#232d41" vertical={false} />
              <XAxis dataKey="uf" stroke="#8a93a6" fontSize={12} />
              <YAxis tickFormatter={(v: number) => formatCurrencyCompact(v)} stroke="#8a93a6" fontSize={12} width={56} />
              <Tooltip
                formatter={(value: number) => formatCurrency(value)}
                contentStyle={{ background: "#151c2c", border: "1px solid #232d41" }}
              />
              <Bar dataKey="valorTotal" fill="#3ecf8e" radius={[4, 4, 0, 0]} name="Faturamento" />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>
      </div>

      <SectionCard title="Lojas" hint={`${formatNumber(vendasPorLoja.length)} lojas (DM_EMPRESA)`}>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Loja</th>
                <th>Cidade</th>
                <th>UF</th>
                <th className="text-right">Vendas</th>
                <th className="text-right">Faturamento</th>
                <th className="text-right">Lucro</th>
                <th className="text-right">Ticket médio</th>
              </tr>
            </thead>
            <tbody>
              {vendasPorLoja.map((loja) => (
                <tr key={loja.loja}>
                  <td>{loja.loja}</td>
                  <td>{loja.cidade}</td>
                  <td>{loja.uf}</td>
                  <td className="text-right">{formatNumber(loja.numeroVendas)}</td>
                  <td className="text-right">{formatCurrency(loja.valorTotal)}</td>
                  <td className="text-right">{formatCurrency(loja.lucro)}</td>
                  <td className="text-right">{formatCurrency(loja.ticketMedio)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </>
  );
}

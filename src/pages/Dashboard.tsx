import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AdSlot } from "../components/AdSlot";
import { KpiCard } from "../components/KpiCard";
import { SectionCard } from "../components/SectionCard";
import { formatCurrency, formatCurrencyCompact, formatDate, formatMonth, formatNumber } from "../lib/format";
import { kpis, vendasPorCategoria, vendasPorMes } from "../lib/data";

export function Dashboard() {
  return (
    <>
      <header className="page-header">
        <h1 className="page-title">Visão geral</h1>
        <p className="page-subtitle">
          Período de {formatDate(kpis.periodoInicio)} a {formatDate(kpis.periodoFim)}
        </p>
      </header>

      <AdSlot />

      <div className="kpi-grid">
        <KpiCard label="Faturamento total" value={formatCurrencyCompact(kpis.valorTotal)} />
        <KpiCard label="Lucro total" value={formatCurrencyCompact(kpis.lucroTotal)} />
        <KpiCard label="Ticket médio" value={formatCurrency(kpis.ticketMedio)} />
        <KpiCard label="Vendas registradas" value={formatNumber(kpis.totalVendas)} />
        <KpiCard label="Clientes ativos" value={formatNumber(kpis.totalClientes)} />
        <KpiCard label="Produtos no catálogo" value={formatNumber(kpis.totalProdutos)} />
        <KpiCard label="Lojas" value={formatNumber(kpis.totalLojas)} />
        <KpiCard label="Vendedores" value={formatNumber(kpis.totalVendedores)} />
      </div>

      <div className="grid-2">
        <SectionCard title="Faturamento mensal" hint="Soma do valor de venda por mês de emissão">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={vendasPorMes}>
              <CartesianGrid stroke="#232d41" vertical={false} />
              <XAxis dataKey="mes" tickFormatter={formatMonth} stroke="#8a93a6" fontSize={12} />
              <YAxis
                tickFormatter={(v: number) => formatCurrencyCompact(v)}
                stroke="#8a93a6"
                fontSize={12}
                width={64}
              />
              <Tooltip
                formatter={(value: number) => formatCurrency(value)}
                labelFormatter={(label: string) => formatMonth(label)}
                contentStyle={{ background: "#151c2c", border: "1px solid #232d41" }}
              />
              <Line type="monotone" dataKey="valorTotal" stroke="#4f8cff" strokeWidth={2} dot={false} name="Faturamento" />
            </LineChart>
          </ResponsiveContainer>
        </SectionCard>

        <SectionCard title="Faturamento por categoria" hint="Departamento do produto (DM_PRODUTO)">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={vendasPorCategoria} layout="vertical" margin={{ left: 24 }}>
              <CartesianGrid stroke="#232d41" horizontal={false} />
              <XAxis type="number" tickFormatter={(v: number) => formatCurrencyCompact(v)} stroke="#8a93a6" fontSize={12} />
              <YAxis type="category" dataKey="categoria" stroke="#8a93a6" fontSize={12} width={110} />
              <Tooltip
                formatter={(value: number) => formatCurrency(value)}
                contentStyle={{ background: "#151c2c", border: "1px solid #232d41" }}
              />
              <Bar dataKey="valorTotal" fill="#4f8cff" radius={[0, 4, 4, 0]} name="Faturamento" />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>
      </div>
    </>
  );
}

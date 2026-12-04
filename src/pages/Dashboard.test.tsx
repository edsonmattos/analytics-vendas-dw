import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Dashboard } from "./Dashboard";
import { kpis } from "../lib/data";
import { formatNumber } from "../lib/format";

describe("Dashboard", () => {
  it("exibe os cartões de KPI com os dados do data warehouse", () => {
    render(<Dashboard />);

    expect(screen.getByText("Faturamento total")).toBeInTheDocument();
    expect(screen.getByText("Vendas registradas")).toBeInTheDocument();
    expect(screen.getByText(formatNumber(kpis.totalVendas))).toBeInTheDocument();
  });
});

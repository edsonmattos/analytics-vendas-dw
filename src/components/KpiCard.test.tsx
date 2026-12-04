import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { KpiCard } from "./KpiCard";

describe("KpiCard", () => {
  it("exibe o rótulo e o valor recebidos", () => {
    render(<KpiCard label="Faturamento total" value="R$ 685 mi" />);

    expect(screen.getByText("Faturamento total")).toBeInTheDocument();
    expect(screen.getByText("R$ 685 mi")).toBeInTheDocument();
  });
});

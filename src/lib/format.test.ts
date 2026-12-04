import { describe, expect, it } from "vitest";
import {
  formatCurrency,
  formatCurrencyCompact,
  formatDate,
  formatMonth,
  formatNumber,
  formatPercent,
} from "./format";

describe("formatCurrency", () => {
  it("formata em Real sem casas decimais", () => {
    const resultado = formatCurrency(1234);
    expect(resultado).toContain("R$");
    expect(resultado).toContain("1.234");
    expect(resultado).not.toContain(",00");
  });
});

describe("formatCurrencyCompact", () => {
  it("formata valores grandes de forma compacta", () => {
    expect(formatCurrencyCompact(1_500_000)).toContain("mi");
  });
});

describe("formatNumber", () => {
  it("usa separador de milhar pt-BR", () => {
    expect(formatNumber(1234567)).toBe("1.234.567");
  });
});

describe("formatPercent", () => {
  it("concatena o símbolo de porcentagem", () => {
    expect(formatPercent(42)).toBe("42%");
  });
});

describe("formatDate", () => {
  it("converte ISO (AAAA-MM-DD) para formato brasileiro", () => {
    expect(formatDate("2026-06-25")).toBe("25/06/2026");
  });
});

describe("formatMonth", () => {
  it("converte AAAA-MM em mês abreviado + ano curto", () => {
    expect(formatMonth("2026-01")).toMatch(/jan.*26/i);
  });
});

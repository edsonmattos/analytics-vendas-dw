import { describe, expect, it } from "vitest";
import { computeAbcCurve } from "./abc.ts";

describe("computeAbcCurve", () => {
  it("classifica como A os itens que somam até 80% do valor acumulado", () => {
    const itens = [{ nome: "x1", valor: 80 }, { nome: "x2", valor: 20 }];
    const resultado = computeAbcCurve(itens, (i) => i.valor);

    expect(resultado[0].classeAbc).toBe("A");
    expect(resultado[0].percentualAcumulado).toBe(80);
  });

  it("classifica como B entre 80% e 95% acumulados", () => {
    const itens = [
      { nome: "x1", valor: 80 },
      { nome: "x2", valor: 10 },
      { nome: "x3", valor: 10 },
    ];
    const resultado = computeAbcCurve(itens, (i) => i.valor);

    expect(resultado[1].classeAbc).toBe("B");
  });

  it("classifica como C o que resta após 95% acumulados", () => {
    const itens = [
      { nome: "x1", valor: 90 },
      { nome: "x2", valor: 6 },
      { nome: "x3", valor: 4 },
    ];
    const resultado = computeAbcCurve(itens, (i) => i.valor);

    expect(resultado[2].classeAbc).toBe("C");
  });

  it("ordena os itens pelo valor decrescente, independentemente da ordem de entrada", () => {
    const itens = [
      { nome: "pequeno", valor: 5 },
      { nome: "grande", valor: 95 },
    ];
    const resultado = computeAbcCurve(itens, (i) => i.valor);

    expect(resultado[0].nome).toBe("grande");
    expect(resultado[1].nome).toBe("pequeno");
  });

  it("retorna percentual 0 quando a lista é vazia", () => {
    const resultado = computeAbcCurve<{ valor: number }>([], (i) => i.valor);
    expect(resultado).toEqual([]);
  });
});

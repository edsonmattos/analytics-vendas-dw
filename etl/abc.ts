import type { ClasseAbc } from "../src/types/analytics.ts";

/**
 * Classificação ABC: ordena os itens pelo valor (decrescente) e classifica
 * pelo percentual acumulado — A até 80%, B até 95%, C no restante.
 */
export function computeAbcCurve<T>(
  items: T[],
  valueOf: (item: T) => number,
): Array<T & { percentualAcumulado: number; classeAbc: ClasseAbc }> {
  const ordenado = [...items].sort((a, b) => valueOf(b) - valueOf(a));
  const totalGeral = ordenado.reduce((acc, item) => acc + valueOf(item), 0);

  let acumulado = 0;
  return ordenado.map((item) => {
    acumulado += valueOf(item);
    const percentualAcumulado = totalGeral > 0 ? (acumulado / totalGeral) * 100 : 0;
    const classeAbc: ClasseAbc = percentualAcumulado <= 80 ? "A" : percentualAcumulado <= 95 ? "B" : "C";
    return { ...item, percentualAcumulado: Math.round(percentualAcumulado * 100) / 100, classeAbc };
  });
}

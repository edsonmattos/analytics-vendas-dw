import kpisJson from "../data/kpis.json";
import metaJson from "../data/meta.json";
import vendasPorDiaJson from "../data/vendasPorDia.json";
import vendasPorMesJson from "../data/vendasPorMes.json";
import vendasPorCategoriaJson from "../data/vendasPorCategoria.json";
import topProdutosJson from "../data/topProdutos.json";
import vendasPorLojaJson from "../data/vendasPorLoja.json";
import vendasPorVendedorJson from "../data/vendasPorVendedor.json";
import vendasPorRegiaoJson from "../data/vendasPorRegiao.json";
import topClientesJson from "../data/topClientes.json";
import type {
  ClienteRanking,
  Kpis,
  LojaRanking,
  Meta,
  ProdutoRanking,
  RegiaoVenda,
  VendaCategoria,
  VendaDiaria,
  VendaMensal,
  VendedorRanking,
} from "../types/analytics";

export const kpis = kpisJson as Kpis;
export const meta = metaJson as Meta;
export const vendasPorDia = vendasPorDiaJson as VendaDiaria[];
export const vendasPorMes = vendasPorMesJson as VendaMensal[];
export const vendasPorCategoria = vendasPorCategoriaJson as VendaCategoria[];
export const topProdutos = topProdutosJson as ProdutoRanking[];
export const vendasPorLoja = vendasPorLojaJson as LojaRanking[];
export const vendasPorVendedor = vendasPorVendedorJson as VendedorRanking[];
export const vendasPorRegiao = vendasPorRegiaoJson as RegiaoVenda[];
export const topClientes = topClientesJson as ClienteRanking[];

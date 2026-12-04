export interface Kpis {
  totalVendas: number;
  valorTotal: number;
  quantidadeTotal: number;
  lucroTotal: number;
  ticketMedio: number;
  totalClientes: number;
  totalProdutos: number;
  totalLojas: number;
  totalVendedores: number;
  periodoInicio: string;
  periodoFim: string;
}

export interface VendaDiaria {
  data: string;
  numeroVendas: number;
  valorTotal: number;
  quantidade: number;
  lucro: number;
}

export interface VendaMensal {
  mes: string;
  numeroVendas: number;
  valorTotal: number;
  quantidade: number;
  lucro: number;
  ticketMedio: number;
}

export interface VendaCategoria {
  categoria: string;
  numeroVendas: number;
  valorTotal: number;
  quantidade: number;
  lucro: number;
}

export type ClasseAbc = "A" | "B" | "C";

export interface ProdutoRanking {
  produto: string;
  categoria: string;
  numeroVendas: number;
  valorTotal: number;
  quantidade: number;
  lucro: number;
  percentualAcumulado: number;
  classeAbc: ClasseAbc;
}

export interface LojaRanking {
  loja: string;
  uf: string | null;
  cidade: string | null;
  numeroVendas: number;
  valorTotal: number;
  lucro: number;
  ticketMedio: number;
}

export interface VendedorRanking {
  vendedor: string;
  numeroVendas: number;
  valorTotal: number;
  lucro: number;
  ticketMedio: number;
}

export interface RegiaoVenda {
  uf: string;
  numeroVendas: number;
  valorTotal: number;
  lucro: number;
}

export interface ClienteRanking {
  cliente: string;
  ramo: string;
  numeroCompras: number;
  valorTotal: number;
  ultimaCompra: string;
}

export interface Meta {
  geradoEm: string;
  origem: string;
  fato: string;
  dimensoes: string[];
}

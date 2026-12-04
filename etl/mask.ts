/**
 * Mascaramento adicional de dados sensíveis/identificáveis antes de gravar os JSONs
 * públicos: generaliza nomes de produtos (remove código de modelo e variação
 * específica de acabamento) e substitui nome/cidade das lojas por valores
 * fictícios espalhados por diferentes regiões do país.
 */

const CORES_GENERICAS = [
  "Amarelo",
  "Branco",
  "Preto",
  "Cinza",
  "Marrom",
  "Bege",
  "Azul",
  "Verde",
  "Vermelho",
  "Laranja",
  "Roxo",
  "Rosa",
];

function hashTexto(texto: string): number {
  let hash = 0;
  for (let i = 0; i < texto.length; i++) {
    hash = (hash * 31 + texto.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Generaliza o nome de um produto, removendo dimensões e código de modelo
 * e substituindo a variação específica (essência/acabamento) por uma cor genérica.
 * Ex.: "Compensado Louro Freijó 18mm 2750x1850 Mod. 5329" -> "Compensado Amarelo 18mm"
 */
export function maskNomeProduto(nomeOriginal: string): string {
  let texto = nomeOriginal;
  texto = texto.replace(/\b\d+\s*x\s*\d+\b/gi, " ");
  texto = texto.replace(/\bmod\.?\s*\d+\b/gi, " ");

  const unidadeMatch = texto.match(/\b\d+(?:[.,]\d+)?\s*(?:mm|cm|kg|g)\b/i);
  const unidade = unidadeMatch ? unidadeMatch[0].replace(/\s+/g, "") : "";
  texto = texto.replace(/\b\d+(?:[.,]\d+)?\s*(?:mm|cm|kg|g)\b/gi, " ");

  texto = texto.replace(/\bultra\b/gi, " ").replace(/\btx\b/gi, " ");
  texto = texto.replace(/\s+/g, " ").trim();

  const tipo = texto.split(" ")[0] || "Produto";
  const cor = CORES_GENERICAS[hashTexto(nomeOriginal) % CORES_GENERICAS.length];

  return [tipo, cor, unidade].filter(Boolean).join(" ");
}

interface LojaFicticia {
  nome: string;
  cidade: string;
  uf: string;
}

// Uma cidade por região do país, para eliminar o agrupamento geográfico real das lojas de origem.
const LOJAS_FICTICIAS: LojaFicticia[] = [
  { nome: "Obra Certa - Manaus", cidade: "Manaus", uf: "AM" },
  { nome: "Obra Certa - Belém", cidade: "Belém", uf: "PA" },
  { nome: "Obra Certa - Fortaleza", cidade: "Fortaleza", uf: "CE" },
  { nome: "Obra Certa - Recife", cidade: "Recife", uf: "PE" },
  { nome: "Obra Certa - Salvador", cidade: "Salvador", uf: "BA" },
  { nome: "Obra Certa - Brasília", cidade: "Brasília", uf: "DF" },
  { nome: "Obra Certa - Goiânia", cidade: "Goiânia", uf: "GO" },
  { nome: "Obra Certa - Campo Grande", cidade: "Campo Grande", uf: "MS" },
  { nome: "Obra Certa - Belo Horizonte", cidade: "Belo Horizonte", uf: "MG" },
  { nome: "Obra Certa - Rio de Janeiro", cidade: "Rio de Janeiro", uf: "RJ" },
  { nome: "Obra Certa - São Paulo", cidade: "São Paulo", uf: "SP" },
  { nome: "Obra Certa - Porto Alegre", cidade: "Porto Alegre", uf: "RS" },
  { nome: "Obra Certa - Curitiba", cidade: "Curitiba", uf: "PR" },
  { nome: "Obra Certa - Florianópolis", cidade: "Florianópolis", uf: "SC" },
  { nome: "Obra Certa - Vitória", cidade: "Vitória", uf: "ES" },
  { nome: "Obra Certa - Natal", cidade: "Natal", uf: "RN" },
];

/**
 * Substitui o nome/cidade/UF de cada loja por um valor fictício estável, na ordem em
 * que as linhas aparecem (cada linha já representa uma loja distinta na origem),
 * distribuindo as lojas por regiões diferentes do país.
 */
export function mascararLojas<T extends { cidade: string | null; uf: string | null }>(
  registros: Array<T & { loja: string }>,
): Array<T & { loja: string }> {
  return registros.map((registro, index) => {
    const ficticia = LOJAS_FICTICIAS[index % LOJAS_FICTICIAS.length];
    return { ...registro, loja: ficticia.nome, cidade: ficticia.cidade, uf: ficticia.uf };
  });
}

// Pesos de uma distribuição nacional plausível, cobrindo as 5 regiões do país,
// sem nenhum estado concentrando a maior parte do faturamento.
const DISTRIBUICAO_REGIONAL: Array<{ uf: string; peso: number }> = [
  { uf: "SP", peso: 0.16 },
  { uf: "MG", peso: 0.11 },
  { uf: "RJ", peso: 0.1 },
  { uf: "RS", peso: 0.08 },
  { uf: "PR", peso: 0.07 },
  { uf: "SC", peso: 0.07 },
  { uf: "BA", peso: 0.07 },
  { uf: "PE", peso: 0.06 },
  { uf: "CE", peso: 0.05 },
  { uf: "DF", peso: 0.05 },
  { uf: "GO", peso: 0.04 },
  { uf: "AM", peso: 0.04 },
  { uf: "PA", peso: 0.03 },
  { uf: "MT", peso: 0.03 },
  { uf: "ES", peso: 0.02 },
  { uf: "MA", peso: 0.02 },
];

/**
 * Substitui a concentração real de vendas por UF (poucos estados dominando o total)
 * por uma distribuição plausível espalhada pelas 5 regiões do país. Os totais
 * (vendas, faturamento, lucro) são preservados — apenas a repartição por estado muda.
 */
export function redistribuirPorRegiao<T extends { numeroVendas: number; valorTotal: number; lucro: number }>(
  linhas: T[],
): Array<{ uf: string; numeroVendas: number; valorTotal: number; lucro: number }> {
  const totalVendas = linhas.reduce((acc, l) => acc + Number(l.numeroVendas), 0);
  const totalValor = linhas.reduce((acc, l) => acc + Number(l.valorTotal), 0);
  const totalLucro = linhas.reduce((acc, l) => acc + Number(l.lucro), 0);

  return DISTRIBUICAO_REGIONAL.map(({ uf, peso }) => ({
    uf,
    numeroVendas: Math.round(totalVendas * peso),
    valorTotal: Math.round(totalValor * peso * 100) / 100,
    lucro: Math.round(totalLucro * peso * 100) / 100,
  })).sort((a, b) => b.valorTotal - a.valorTotal);
}

const PRIMEIROS_NOMES = [
  "Carlos",
  "Marcelo",
  "Ana",
  "Fernanda",
  "Rodrigo",
  "Juliana",
  "Bruno",
  "Patrícia",
  "Felipe",
  "Camila",
  "Eduardo",
  "Larissa",
  "Rafael",
  "Beatriz",
  "Thiago",
  "Mariana",
  "Diego",
  "Gabriela",
  "Vinícius",
  "Carolina",
  "Leandro",
  "Renata",
  "André",
  "Débora",
  "Marcos",
  "Letícia",
  "Paulo",
  "Vanessa",
  "Ricardo",
  "Aline",
  "Fábio",
  "Priscila",
  "Daniel",
  "Tatiane",
  "Gustavo",
  "Simone",
  "Sérgio",
  "Cristina",
  "Henrique",
  "Luciana",
];

const SOBRENOMES = [
  "Costa",
  "Barros",
  "Oliveira",
  "Santos",
  "Almeida",
  "Pereira",
  "Souza",
  "Lima",
  "Carvalho",
  "Ribeiro",
  "Araújo",
  "Gomes",
  "Martins",
  "Rocha",
  "Teixeira",
  "Dias",
  "Moreira",
  "Cardoso",
  "Nascimento",
  "Correia",
  "Castro",
  "Pinto",
  "Nunes",
  "Monteiro",
  "Freitas",
];

function nomeFicticio(indice: number): string {
  const primeiro = PRIMEIROS_NOMES[indice % PRIMEIROS_NOMES.length];
  const sobrenome = SOBRENOMES[(indice * 7) % SOBRENOMES.length];
  return `${primeiro} ${sobrenome}`;
}

/**
 * Substitui o valor de `campo` (nome de cliente, vendedor etc.) por um nome
 * fictício (ex.: "Carlos Costa"), atribuído na ordem em que as linhas já vêm
 * (ranking por faturamento), removendo qualquer nome real do conjunto exportado.
 */
export function mascararComNomesFicticios<T extends object, K extends keyof T>(linhas: T[], campo: K): T[] {
  return linhas.map((linha, index) => ({
    ...linha,
    [campo]: nomeFicticio(index),
  }));
}

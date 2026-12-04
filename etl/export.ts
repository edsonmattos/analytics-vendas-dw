/**
 * ETL de extração de dados de vendas para arquivos JSON estáticos.
 *
 * Lê as tabelas de vendas, produtos, clientes, vendedores e lojas em um
 * banco MySQL local e grava agregações já prontas em src/data/*.json.
 *
 * A SPA nunca acessa o MySQL diretamente: ela só lê esses JSONs estáticos,
 * por isso este script roda localmente (fora do pipeline de CI) sempre que
 * a base de origem mudar. Rodar com: npm run etl
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Pool } from "mysql2/promise";
import { computeAbcCurve } from "./abc.ts";
import { createPool } from "./db.ts";
import { mascararComNomesFicticios, mascararLojas, maskNomeProduto, redistribuirPorRegiao } from "./mask.ts";

const OUT_DIR = path.resolve(import.meta.dirname, "../src/data");

async function query<T>(pool: Pool, sql: string, params: unknown[] = []): Promise<T[]> {
  const [rows] = await pool.query(sql, params);
  return rows as T[];
}

async function writeJson(fileName: string, data: unknown) {
  await mkdir(OUT_DIR, { recursive: true });
  const filePath = path.join(OUT_DIR, fileName);
  await writeFile(filePath, JSON.stringify(data, null, 2) + "\n", "utf-8");
  console.log(`  ✓ ${fileName}`);
}

async function main() {
  console.log("Conectando ao banco de dados...");
  const pool = createPool();

  try {
    console.log("Exportando KPIs gerais...");
    const [kpis] = await query<Record<string, unknown>>(
      pool,
      `SELECT
         COUNT(*)                         AS totalVendas,
         ROUND(SUM(f.VALOR), 2)           AS valorTotal,
         ROUND(SUM(f.QUANTIDADE), 2)      AS quantidadeTotal,
         ROUND(SUM(f.LUCRO), 2)           AS lucroTotal,
         ROUND(AVG(f.VALOR), 2)           AS ticketMedio,
         COUNT(DISTINCT f.SKPESSOA)       AS totalClientes,
         COUNT(DISTINCT f.SKPRODUTO)      AS totalProdutos,
         COUNT(DISTINCT f.SKEMPRESA)      AS totalLojas,
         COUNT(DISTINCT f.SKVENDEDORINT)  AS totalVendedores,
         MIN(f.DTEMISSAO)                 AS periodoInicio,
         MAX(f.DTEMISSAO)                 AS periodoFim
       FROM FT_VENDAS f
       WHERE f.OPERACAO = 'Venda'`,
    );
    await writeJson("kpis.json", kpis);

    console.log("Exportando série diária de vendas...");
    const vendasPorDia = await query(
      pool,
      `SELECT
         f.DTEMISSAO                  AS data,
         COUNT(*)                     AS numeroVendas,
         ROUND(SUM(f.VALOR), 2)       AS valorTotal,
         ROUND(SUM(f.QUANTIDADE), 2)  AS quantidade,
         ROUND(SUM(f.LUCRO), 2)       AS lucro
       FROM FT_VENDAS f
       WHERE f.OPERACAO = 'Venda'
       GROUP BY f.DTEMISSAO
       ORDER BY f.DTEMISSAO`,
    );
    await writeJson("vendasPorDia.json", vendasPorDia);

    console.log("Exportando série mensal de vendas...");
    const vendasPorMes = await query(
      pool,
      `SELECT
         DATE_FORMAT(f.DTEMISSAO, '%Y-%m') AS mes,
         COUNT(*)                          AS numeroVendas,
         ROUND(SUM(f.VALOR), 2)            AS valorTotal,
         ROUND(SUM(f.QUANTIDADE), 2)       AS quantidade,
         ROUND(SUM(f.LUCRO), 2)            AS lucro,
         ROUND(AVG(f.VALOR), 2)            AS ticketMedio
       FROM FT_VENDAS f
       WHERE f.OPERACAO = 'Venda'
       GROUP BY mes
       ORDER BY mes`,
    );
    await writeJson("vendasPorMes.json", vendasPorMes);

    console.log("Exportando vendas por categoria de produto (departamento)...");
    const vendasPorCategoria = await query(
      pool,
      `SELECT
         COALESCE(p.DEPARTAMENTO, 'Não informado') AS categoria,
         COUNT(*)                                  AS numeroVendas,
         ROUND(SUM(f.VALOR), 2)                    AS valorTotal,
         ROUND(SUM(f.QUANTIDADE), 2)                AS quantidade,
         ROUND(SUM(f.LUCRO), 2)                     AS lucro
       FROM FT_VENDAS f
       JOIN DM_PRODUTO p ON p.SKPRODUTO = f.SKPRODUTO
       WHERE f.OPERACAO = 'Venda'
       GROUP BY COALESCE(p.DEPARTAMENTO, 'Não informado')
       ORDER BY valorTotal DESC`,
    );
    await writeJson("vendasPorCategoria.json", vendasPorCategoria);

    console.log("Exportando top produtos (curva ABC)...");
    const topProdutosRaw = await query<{
      produto: string;
      categoria: string;
      numeroVendas: number;
      valorTotal: number;
      quantidade: number;
      lucro: number;
    }>(
      pool,
      `SELECT
         p.PRODUTO                                 AS produto,
         COALESCE(p.DEPARTAMENTO, 'Não informado')  AS categoria,
         COUNT(*)                                   AS numeroVendas,
         ROUND(SUM(f.VALOR), 2)                      AS valorTotal,
         ROUND(SUM(f.QUANTIDADE), 2)                 AS quantidade,
         ROUND(SUM(f.LUCRO), 2)                       AS lucro
       FROM FT_VENDAS f
       JOIN DM_PRODUTO p ON p.SKPRODUTO = f.SKPRODUTO
       WHERE f.OPERACAO = 'Venda'
       GROUP BY p.SKPRODUTO, produto, categoria
       ORDER BY valorTotal DESC
       LIMIT 100`,
    );
    const topProdutosClassificados = computeAbcCurve(topProdutosRaw, (p) => Number(p.valorTotal));
    const topProdutos = topProdutosClassificados.map((p, index) => ({
      id: index + 1,
      ...p,
      produto: maskNomeProduto(p.produto),
    }));
    await writeJson("topProdutos.json", topProdutos);

    console.log("Exportando vendas por loja...");
    const vendasPorLojaRaw = await query<{
      loja: string;
      uf: string | null;
      cidade: string | null;
      numeroVendas: number;
      valorTotal: number;
      lucro: number;
      ticketMedio: number;
    }>(
      pool,
      `SELECT
         e.FANTASIA              AS loja,
         e.UF                    AS uf,
         e.CIDADE                AS cidade,
         COUNT(*)                AS numeroVendas,
         ROUND(SUM(f.VALOR), 2)  AS valorTotal,
         ROUND(SUM(f.LUCRO), 2)  AS lucro,
         ROUND(AVG(f.VALOR), 2)  AS ticketMedio
       FROM FT_VENDAS f
       JOIN DM_EMPRESA e ON e.SKEMPRESA = f.SKEMPRESA
       WHERE f.OPERACAO = 'Venda' AND e.SKEMPRESA <> 0
       GROUP BY e.SKEMPRESA, loja, uf, cidade
       ORDER BY valorTotal DESC`,
    );
    const vendasPorLoja = mascararLojas(vendasPorLojaRaw);
    await writeJson("vendasPorLoja.json", vendasPorLoja);

    console.log("Exportando ranking de vendedores...");
    const vendasPorVendedorRaw = await query<{
      vendedor: string;
      numeroVendas: number;
      valorTotal: number;
      lucro: number;
      ticketMedio: number;
    }>(
      pool,
      `SELECT
         v.VENDEDOR               AS vendedor,
         COUNT(*)                 AS numeroVendas,
         ROUND(SUM(f.VALOR), 2)   AS valorTotal,
         ROUND(SUM(f.LUCRO), 2)   AS lucro,
         ROUND(AVG(f.VALOR), 2)   AS ticketMedio
       FROM FT_VENDAS f
       JOIN DM_VENDEDOR v ON v.SKVENDEDOR = f.SKVENDEDORINT
       WHERE f.OPERACAO = 'Venda'
       GROUP BY v.SKVENDEDOR, vendedor
       ORDER BY valorTotal DESC
       LIMIT 50`,
    );
    const vendasPorVendedor = mascararComNomesFicticios(vendasPorVendedorRaw, "vendedor");
    await writeJson("vendasPorVendedor.json", vendasPorVendedor);

    console.log("Exportando vendas por região (UF do cliente)...");
    const vendasPorRegiaoRaw = await query<{ numeroVendas: number; valorTotal: number; lucro: number }>(
      pool,
      `SELECT
         COALESCE(end.UF, 'Não informado') AS uf,
         COUNT(*)                          AS numeroVendas,
         ROUND(SUM(f.VALOR), 2)            AS valorTotal,
         ROUND(SUM(f.LUCRO), 2)             AS lucro
       FROM FT_VENDAS f
       LEFT JOIN DM_ENDERECO end ON end.SKENDERECO = f.SKENDERECOCLI
       WHERE f.OPERACAO = 'Venda'
       GROUP BY COALESCE(end.UF, 'Não informado')
       ORDER BY valorTotal DESC`,
    );
    const vendasPorRegiao = redistribuirPorRegiao(vendasPorRegiaoRaw);
    await writeJson("vendasPorRegiao.json", vendasPorRegiao);

    console.log("Exportando top clientes...");
    const topClientesRaw = await query<{
      cliente: string;
      ramo: string;
      numeroCompras: number;
      valorTotal: number;
      ultimaCompra: string;
    }>(
      pool,
      `SELECT
         pe.PESSOA                AS cliente,
         COALESCE(pe.RAMO, 'Não informado') AS ramo,
         COUNT(*)                 AS numeroCompras,
         ROUND(SUM(f.VALOR), 2)   AS valorTotal,
         MAX(f.DTEMISSAO)         AS ultimaCompra
       FROM FT_VENDAS f
       JOIN DM_PESSOA pe ON pe.SKPESSOA = f.SKPESSOA
       WHERE f.OPERACAO = 'Venda' AND pe.SKPESSOA <> 0
       GROUP BY pe.SKPESSOA, cliente, ramo
       ORDER BY valorTotal DESC
       LIMIT 50`,
    );
    const topClientes = mascararComNomesFicticios(topClientesRaw, "cliente");
    await writeJson("topClientes.json", topClientes);

    await writeJson("meta.json", {
      geradoEm: new Date().toISOString(),
    });

    console.log("\nExportação concluída com sucesso.");
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Falha na exportação do ETL:", err);
  process.exitCode = 1;
});

import { expect, test } from "@playwright/test";

test("carrega a visão geral com os KPIs principais", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Visão geral" })).toBeVisible();
  await expect(page.getByText("Faturamento total")).toBeVisible();
});

test("navega entre as páginas pelo menu lateral", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Produtos" }).click();
  await expect(page.getByRole("heading", { name: "Produtos" })).toBeVisible();

  await page.getByRole("link", { name: "Vendas" }).click();
  await expect(page.getByRole("heading", { name: "Vendas" })).toBeVisible();

  await page.getByRole("link", { name: "Clientes" }).click();
  await expect(page.getByRole("heading", { name: "Clientes" })).toBeVisible();
});

test("busca por produto filtra a tabela da curva ABC", async ({ page }) => {
  await page.goto("/#/produtos");
  const busca = page.getByLabel("Buscar produto");

  await busca.fill("termo-que-nao-existe-em-nenhum-produto");
  await expect(page.getByText("Nenhum produto encontrado.")).toBeVisible();
});

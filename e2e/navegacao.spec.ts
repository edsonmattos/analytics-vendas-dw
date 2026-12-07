import { expect, test } from "@playwright/test";

async function login(page: import("@playwright/test").Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.getByLabel("E-mail").fill("admin@analytics_vendas.com");
  await page.getByLabel("Senha").fill("!Qwerty");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "Visão geral" })).toBeVisible();
}

test("mostra a landing page antes do login", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Decisões de vendas guiadas por dados, em tempo real" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Entrar" })).toBeVisible();
});

test("exige login para acessar o painel", async ({ page }) => {
  await page.goto("/#/painel");
  await expect(page.getByLabel("E-mail")).toBeVisible();
});

test("faz login e carrega a visão geral com os KPIs principais", async ({ page }) => {
  await login(page);
  await expect(page.getByText("Faturamento total")).toBeVisible();
});

test("navega entre as páginas pelo menu lateral", async ({ page }) => {
  await login(page);

  await page.getByRole("link", { name: "Produtos" }).click();
  await expect(page.getByRole("heading", { name: "Produtos" })).toBeVisible();

  await page.getByRole("link", { name: "Vendas" }).click();
  await expect(page.getByRole("heading", { name: "Vendas" })).toBeVisible();

  await page.getByRole("link", { name: "Clientes" }).click();
  await expect(page.getByRole("heading", { name: "Clientes" })).toBeVisible();
});

test("busca por produto filtra a tabela da curva ABC", async ({ page }) => {
  await login(page);
  await page.getByRole("link", { name: "Produtos" }).click();

  const busca = page.getByLabel("Buscar produto");
  await busca.fill("termo-que-nao-existe-em-nenhum-produto");
  await expect(page.getByText("Nenhum produto encontrado.")).toBeVisible();
});

test("faz logout e volta para a tela de login", async ({ page }) => {
  await login(page);
  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page.getByLabel("E-mail")).toBeVisible();
});

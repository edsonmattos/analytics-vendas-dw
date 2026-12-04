import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import App from "./App";

const STORAGE_KEY = "analytics-vendas.autenticado";

describe("App (acesso não autenticado)", () => {
  beforeEach(() => {
    window.location.hash = "";
    localStorage.removeItem(STORAGE_KEY);
  });

  it("redireciona para o login quando não autenticado", async () => {
    render(<App />);
    expect(await screen.findByRole("heading", { name: "Analytics de Vendas" })).toBeInTheDocument();
    expect(screen.getByLabelText("E-mail")).toBeInTheDocument();
  });

  it("mostra erro com credenciais inválidas", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByLabelText("E-mail");

    await user.type(screen.getByLabelText("E-mail"), "errado@example.com");
    await user.type(screen.getByLabelText("Senha"), "senhaerrada");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("inválidos");
  });

  it("acessa o painel com as credenciais de teste", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByLabelText("E-mail");

    await user.type(screen.getByLabelText("E-mail"), "admin@analytics_vendas.com");
    await user.type(screen.getByLabelText("Senha"), "!Qwerty");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("heading", { name: "Visão geral" })).toBeInTheDocument();
  });
});

describe("App (navegação autenticada)", () => {
  beforeEach(() => {
    window.location.hash = "";
    localStorage.setItem(STORAGE_KEY, "1");
  });

  afterEach(() => {
    localStorage.removeItem(STORAGE_KEY);
  });

  it("mostra a Visão geral por padrão", async () => {
    render(<App />);
    expect(await screen.findByRole("heading", { name: "Visão geral" })).toBeInTheDocument();
  });

  it("navega para Produtos ao clicar no menu lateral", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole("heading", { name: "Visão geral" });

    await user.click(screen.getByRole("link", { name: "Produtos" }));

    expect(await screen.findByRole("heading", { name: "Produtos" })).toBeInTheDocument();
  });

  it("navega para Clientes ao clicar no menu lateral", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole("heading", { name: "Visão geral" });

    await user.click(screen.getByRole("link", { name: "Clientes" }));

    expect(await screen.findByRole("heading", { name: "Clientes" })).toBeInTheDocument();
  });

  it("volta para o login ao clicar em Sair", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole("heading", { name: "Visão geral" });

    await user.click(screen.getByRole("button", { name: "Sair" }));

    expect(await screen.findByLabelText("E-mail")).toBeInTheDocument();
  });
});

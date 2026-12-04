import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";

describe("App (navegação da SPA)", () => {
  beforeEach(() => {
    window.location.hash = "";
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
});

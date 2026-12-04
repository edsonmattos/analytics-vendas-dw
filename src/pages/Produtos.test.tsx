import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Produtos } from "./Produtos";
import { topProdutos } from "../lib/data";

describe("Produtos", () => {
  it("lista os produtos do ranking ao carregar", () => {
    render(<Produtos />);

    expect(screen.getByText(topProdutos[0].produto)).toBeInTheDocument();
  });

  it("filtra a tabela ao buscar por um termo que não existe", async () => {
    const user = userEvent.setup();
    render(<Produtos />);

    await user.type(screen.getByLabelText("Buscar produto"), "termo-que-nao-existe-em-nenhum-produto");

    expect(screen.getByText("Nenhum produto encontrado.")).toBeInTheDocument();
  });

  it("filtra a tabela por categoria", async () => {
    const user = userEvent.setup();
    const categoriaAlvo = topProdutos[0].categoria;
    render(<Produtos />);

    await user.type(screen.getByLabelText("Buscar produto"), categoriaAlvo);

    for (const linha of screen.getAllByRole("row").slice(1)) {
      expect(linha.textContent).toContain(categoriaAlvo);
    }
  });
});

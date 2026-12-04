/**
 * Autenticação simulada apenas no client, sem backend: serve para demonstrar o
 * fluxo de tela inicial → login → painel. Não é um mecanismo de segurança real
 * (as credenciais ficam no bundle público), já que todos os dados exibidos no
 * painel já são públicos e estáticos.
 */
const STORAGE_KEY = "analytics-vendas.autenticado";

const CREDENCIAIS_TESTE = {
  email: "admin@analytics_vendas.com",
  senha: "!Qwerty",
};

export function autenticar(email: string, senha: string): boolean {
  const ok = email.trim().toLowerCase() === CREDENCIAIS_TESTE.email.toLowerCase() && senha === CREDENCIAIS_TESTE.senha;
  if (ok) {
    localStorage.setItem(STORAGE_KEY, "1");
  }
  return ok;
}

export function estaAutenticado(): boolean {
  return localStorage.getItem(STORAGE_KEY) === "1";
}

export function sair(): void {
  localStorage.removeItem(STORAGE_KEY);
}

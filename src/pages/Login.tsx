import { useState } from "react";
import type { FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { autenticar, estaAutenticado } from "../lib/auth";

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");

  if (estaAutenticado()) {
    const destino = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? "/painel";
    return <Navigate to={destino} replace />;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (autenticar(email, senha)) {
      setErro("");
      navigate("/painel", { replace: true });
    } else {
      setErro("E-mail ou senha inválidos.");
    }
  }

  return (
    <div className="login-shell">
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <h1 className="login-title">Analytics de Vendas</h1>
        <p className="login-subtitle">Entre para acessar o painel</p>

        <label className="field-label" htmlFor="email">
          E-mail
        </label>
        <input
          id="email"
          type="email"
          className="search-input field-input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="username"
          required
        />

        <label className="field-label" htmlFor="senha">
          Senha
        </label>
        <input
          id="senha"
          type="password"
          className="search-input field-input"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          autoComplete="current-password"
          required
        />

        {erro && (
          <p className="login-error" role="alert">
            {erro}
          </p>
        )}

        <button type="submit" className="login-button">
          Entrar
        </button>

        <p className="login-hint">
          Login de teste: <code>admin@analytics_vendas.com</code> / <code>!Qwerty</code>
        </p>
      </form>
    </div>
  );
}

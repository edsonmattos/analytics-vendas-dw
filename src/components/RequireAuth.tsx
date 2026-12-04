import { Navigate, Outlet, useLocation } from "react-router-dom";
import { estaAutenticado } from "../lib/auth";

export function RequireAuth() {
  const location = useLocation();

  if (!estaAutenticado()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { rolPuedeVerRuta, rutaInicial } from './roleAccess';

export function RequireAuth() {
  const { usuario, cargando } = useAuth();
  const location = useLocation();

  if (cargando) return <div className="auth-loading">Comprobando sesión…</div>;
  if (!usuario) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (!rolPuedeVerRuta(usuario.Rol, location.pathname)) {
    return <Navigate to={rutaInicial(usuario.Rol)} replace />;
  }
  return <Outlet />;
}

import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, ShoppingCart } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { ApiError } from '../lib/api';
import { Field } from '../components/ui';

export function Login() {
  const { usuario, cargando, errorInicial, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [origen] = useState(() => {
    const from = (location.state as { from?: unknown } | null)?.from;
    return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//')
      ? from
      : '/';
  });

  if (cargando) {
    return <div className="auth-loading">Comprobando sesión…</div>;
  }
  if (usuario) return <Navigate to="/" replace />;

  const iniciarSesion = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    setError('');
    setEnviando(true);
    try {
      await login(email, password);
      navigate(origen, { replace: true });
    } catch (fallo) {
      setError(
        fallo instanceof ApiError && fallo.status === 401
          ? 'El correo o la contraseña no son correctos.'
          : fallo instanceof Error
            ? fallo.message
            : 'No se pudo iniciar sesión.',
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="login-screen">
      <section className="card login-card">
        <div className="login-brand"><span><ShoppingCart size={20} /></span><b>Supermercado UPDS</b></div>
        <h1>Iniciar sesión</h1>
        <p className="muted">Ingresa con el correo y la contraseña de tu usuario.</p>
        {errorInicial && <p className="bad" role="alert">{errorInicial}</p>}
        <form onSubmit={iniciarSesion}>
          <div className="login-fields">
            <Field label="Correo electrónico">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
                autoFocus
              />
            </Field>
            <Field label="Contraseña">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </Field>
          </div>
          {error && <p className="bad" role="alert">{error}</p>}
          <button type="submit" className="btn primary login-submit" disabled={enviando}>
            <LogIn size={16} /> {enviando ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>
      </section>
    </div>
  );
}

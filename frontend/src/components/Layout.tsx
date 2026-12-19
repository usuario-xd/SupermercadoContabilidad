import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowDownToLine, ArrowUpFromLine, BarChart3, BookOpen, ChevronDown, ClipboardList, FileText, LayoutDashboard, Library, ListTree, LogOut, Menu, Moon, Package, Scale, ShoppingBag, ShoppingCart, Sun, Tags, Truck, UserPlus, Users, Warehouse } from 'lucide-react';
import { useStore } from '../data/store';
import { api } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { esAlmacenero, esContador, rolPuedeVerRuta } from '../auth/roleAccess';

const MENU = [
  { grupo: '', items: [['/', 'Panel principal', LayoutDashboard], ['/ventas', 'Ventas', ShoppingBag], ['/clientes', 'Clientes', Users], ['/compras', 'Compras', Package], ['/inventario', 'Inventario', Warehouse], ['/productos', 'Productos', Tags], ['/proveedores', 'Proveedores', Truck], ['/kardex', 'Kardex', ClipboardList]] },
  { grupo: 'Contabilidad', items: [['/plan-cuentas', 'Plan de cuentas', ListTree], ['/comprobantes', 'Comprobantes', FileText], ['/libro-diario', 'Libro diario', BookOpen], ['/libro-mayor', 'Libro mayor', Library], ['/estados-financieros', 'Estados financieros', Scale], ['/cuentas-por-cobrar', 'Cuentas por cobrar', ArrowDownToLine], ['/cuentas-por-pagar', 'Cuentas por pagar', ArrowUpFromLine]] },
  { grupo: 'Gestión', items: [['/reportes', 'Reportes', BarChart3], ['/usuarios', 'Usuarios', UserPlus]] },
] as const;

export function Layout() {
  const { sucursal, setSucursal, sucursales, apiErrores } = useStore();
  const { usuario, logout } = useAuth();
  const [tema, setTema] = useState(() => localStorage.getItem('tema') ?? 'light');
  const [abierto, setAbierto] = useState(false);
  const [menuUsuario, setMenuUsuario] = useState(false);
  const [errorSesion, setErrorSesion] = useState('');
  const menuUsuarioRef = useRef<HTMLDivElement>(null);
  const botonUsuarioRef = useRef<HTMLButtonElement>(null);
  const [apiEstado, setApiEstado] = useState<{ conectado: boolean | null; mensaje: string }>({
    conectado: null,
    mensaje: 'Comprobando conexión con el backend…',
  });
  const { pathname } = useLocation();
  const cerrarSesion = async () => {
    setErrorSesion('');
    try {
      await logout();
    } catch (error) {
      setErrorSesion(error instanceof Error ? error.message : 'No se pudo cerrar la sesión.');
    }
  };
  const iniciales = usuario?.nombre
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0] ?? '')
    .join('')
    .toUpperCase() ?? 'U';
  useEffect(() => { document.documentElement.dataset.theme = tema; localStorage.setItem('tema', tema); }, [tema]);
  useEffect(() => {
    setAbierto(false);
    setMenuUsuario(false);
  }, [pathname]);
  useEffect(() => {
    if (!menuUsuario) return;
    const cerrarAlHacerClickFuera = (evento: PointerEvent) => {
      if (evento.target instanceof Node && !menuUsuarioRef.current?.contains(evento.target)) {
        setMenuUsuario(false);
      }
    };
    const cerrarConEscape = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        setMenuUsuario(false);
        botonUsuarioRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', cerrarAlHacerClickFuera);
    document.addEventListener('keydown', cerrarConEscape);
    return () => {
      document.removeEventListener('pointerdown', cerrarAlHacerClickFuera);
      document.removeEventListener('keydown', cerrarConEscape);
    };
  }, [menuUsuario]);
  useEffect(() => {
    let activo = true;
    api.get<string>('/').then(
      () => {
        if (activo) setApiEstado({ conectado: true, mensaje: 'Backend conectado' });
      },
      (error: unknown) => {
        if (activo) {
          setApiEstado({
            conectado: false,
            mensaje: error instanceof Error ? error.message : 'No se pudo conectar con el backend.',
          });
        }
      },
    );
    return () => { activo = false; };
  }, []);

  return (
    <div className="app">
      <aside className={abierto ? 'open' : ''}>
        <div className="brand"><span><ShoppingCart size={20} /></span> Supermercado UPDS</div>
        <nav>
          {MENU.map((s) => {
            const items = s.items.filter(([to]) => rolPuedeVerRuta(usuario?.Rol, to));
            if (!items.length) return null;
            return (
              <div key={s.grupo}>
                {s.grupo && <h4>{s.grupo}</h4>}
                {items.map(([to, texto, Icono]) => <NavLink key={to} to={to} end={to === '/'}><Icono size={17} /> {texto}</NavLink>)}
              </div>
            );
          })}
        </nav>
      </aside>
      {abierto && <div className="scrim" onClick={() => setAbierto(false)} />}
      <div className="main">
        <header>
          <button className="icon menu" aria-label="Abrir menú" onClick={() => setAbierto(true)}><Menu size={20} /></button>
          <span className="spacer" />
          <span className={apiEstado.conectado === false ? 'bad' : 'muted'} title={apiEstado.mensaje}>
            {apiEstado.conectado === null ? 'Conectando…' : apiEstado.conectado ? 'Backend conectado' : 'Backend desconectado'}
          </span>
          {!esAlmacenero(usuario?.Rol) && !esContador(usuario?.Rol) && <select value={sucursal} onChange={(e) => setSucursal(e.target.value)} aria-label="Sucursal">
            <option value="Todas">Todas las sucursales</option>
            {sucursales.map((s) => <option key={s}>{s}</option>)}
          </select>}
          <span className="muted date">{new Date().toLocaleDateString('es-BO', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          <button className="icon" aria-label="Cambiar tema" onClick={() => setTema(tema === 'light' ? 'dark' : 'light')}>{tema === 'light' ? <Moon size={18} /> : <Sun size={18} />}</button>
          <div className="account-menu" ref={menuUsuarioRef}>
            <button
              ref={botonUsuarioRef}
              type="button"
              className="account-trigger"
              aria-haspopup="menu"
              aria-expanded={menuUsuario}
              aria-label={`Cuenta de ${usuario?.nombre ?? 'usuario'}, rol ${usuario?.Rol ?? ''}`}
              onClick={() => setMenuUsuario((abierto) => !abierto)}
            >
              <span className="avatar">{iniciales}</span>
              <span className="account-copy">
                <strong>{usuario?.nombre}</strong>
                <small>{usuario?.Rol}</small>
              </span>
              <ChevronDown size={16} aria-hidden="true" />
            </button>
            {menuUsuario && (
              <div className="account-popover" role="menu" aria-label="Opciones de cuenta">
                <div className="account-details">
                  <strong>{usuario?.nombre}</strong>
                  <span className="muted">{usuario?.email}</span>
                  <span className="badge info">{usuario?.Rol}</span>
                </div>
                <button
                  type="button"
                  className="account-logout"
                  role="menuitem"
                  onClick={() => {
                    setMenuUsuario(false);
                    void cerrarSesion();
                  }}
                >
                  <LogOut size={16} /> Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </header>
        <main>
          {errorSesion && <div className="card bad" role="alert">{errorSesion}</div>}
          {!!apiErrores.length && <div className="card bad" role="alert">
            <b>No se pudieron cargar algunos datos del backend:</b>
            <ul>{apiErrores.map((error) => <li key={error}>{error}</li>)}</ul>
          </div>}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

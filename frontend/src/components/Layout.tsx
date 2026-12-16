import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowDownToLine, ArrowUpFromLine, BarChart3, BookOpen, ClipboardList, FileText, LayoutDashboard, Library, ListTree, Menu, Moon, Package, ShoppingBag, ShoppingCart, Sun, Tags, Truck, Users, Warehouse } from 'lucide-react';
import { SUCURSALES } from '../data/mock';
import { useStore } from '../data/store';

const MENU = [
  { grupo: '', items: [['/', 'Panel principal', LayoutDashboard], ['/ventas', 'Ventas', ShoppingBag], ['/clientes', 'Clientes', Users], ['/compras', 'Compras', Package], ['/inventario', 'Inventario', Warehouse], ['/productos', 'Productos', Tags], ['/proveedores', 'Proveedores', Truck], ['/kardex', 'Kardex', ClipboardList]] },
  { grupo: 'Contabilidad', items: [['/plan-cuentas', 'Plan de cuentas', ListTree], ['/comprobantes', 'Comprobantes', FileText], ['/libro-diario', 'Libro diario', BookOpen], ['/libro-mayor', 'Libro mayor', Library], ['/cuentas-por-cobrar', 'Cuentas por cobrar', ArrowDownToLine], ['/cuentas-por-pagar', 'Cuentas por pagar', ArrowUpFromLine]] },
  { grupo: 'Gestión', items: [['/reportes', 'Reportes', BarChart3]] },
] as const;

export function Layout() {
  const { sucursal, setSucursal } = useStore();
  const [tema, setTema] = useState(() => localStorage.getItem('tema') ?? 'light');
  const [abierto, setAbierto] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { document.documentElement.dataset.theme = tema; localStorage.setItem('tema', tema); }, [tema]);
  useEffect(() => setAbierto(false), [pathname]);

  return (
    <div className="app">
      <aside className={abierto ? 'open' : ''}>
        <div className="brand"><span><ShoppingCart size={20} /></span> Comercio</div>
        <nav>
          {MENU.map((s) => (
            <div key={s.grupo}>
              {s.grupo && <h4>{s.grupo}</h4>}
              {s.items.map(([to, texto, Icono]) => <NavLink key={to} to={to} end={to === '/'}><Icono size={17} /> {texto}</NavLink>)}
            </div>
          ))}
        </nav>
      </aside>
      {abierto && <div className="scrim" onClick={() => setAbierto(false)} />}
      <div className="main">
        <header>
          <button className="icon menu" aria-label="Abrir menú" onClick={() => setAbierto(true)}><Menu size={20} /></button>
          <span className="spacer" />
          <select value={sucursal} onChange={(e) => setSucursal(e.target.value)} aria-label="Sucursal">
            <option value="Todas">Todas las sucursales</option>
            {SUCURSALES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <span className="muted date">{new Date().toLocaleDateString('es-BO', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          <button className="icon" aria-label="Cambiar tema" onClick={() => setTema(tema === 'light' ? 'dark' : 'light')}>{tema === 'light' ? <Moon size={18} /> : <Sun size={18} />}</button>
          <span className="avatar">AD</span><span className="user">Administrador</span>
        </header>
        <main><Outlet /></main>
      </div>
    </div>
  );
}

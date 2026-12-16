import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { StoreProvider } from './data/store';
import { Panel, Reportes } from './pages/Resumen';
import { DetalleOperacion, ListaOperaciones, NuevaOperacion } from './pages/Operaciones';
import { Clientes, Inventario, PlanCuentas, Productos, Proveedores } from './pages/Catalogos';
import { Comprobantes, Kardex, LibroDiario, LibroMayor } from './pages/Contabilidad';
import { CuentasPendientes } from './pages/Cuentas';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Panel />} />
            {(['venta', 'compra'] as const).map((c) => [
              <Route key={c} path={`${c}s`} element={<ListaOperaciones key={c} clase={c} />} />,
              <Route key={`${c}n`} path={`${c}s/nueva`} element={<NuevaOperacion key={c} clase={c} />} />,
              <Route key={`${c}d`} path={`${c}s/:id`} element={<DetalleOperacion key={c} clase={c} />} />,
            ])}
            <Route path="clientes" element={<Clientes />} />
            <Route path="proveedores" element={<Proveedores />} />
            <Route path="productos" element={<Productos />} />
            <Route path="inventario" element={<Inventario />} />
            <Route path="kardex" element={<Kardex />} />
            <Route path="plan-cuentas" element={<PlanCuentas />} />
            <Route path="comprobantes" element={<Comprobantes />} />
            <Route path="libro-diario" element={<LibroDiario />} />
            <Route path="libro-mayor" element={<LibroMayor />} />
            <Route path="cuentas-por-cobrar" element={<CuentasPendientes key="v" clase="venta" />} />
            <Route path="cuentas-por-pagar" element={<CuentasPendientes key="c" clase="compra" />} />
            <Route path="reportes" element={<Reportes />} />
            <Route path="*" element={<p>Página no encontrada.</p>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  </StrictMode>,
);

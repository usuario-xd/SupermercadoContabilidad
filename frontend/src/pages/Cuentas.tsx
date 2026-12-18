import { useState } from 'react';
import { Badge, Field, Modal, PageHeader, Stat, Table } from '../components/ui';
import { useAuth } from '../auth/AuthContext';
import { esContador } from '../auth/roleAccess';
import { useStore } from '../data/store';
import type { Operacion } from '../data/types';
import { bs, coincide, enRango, fecha, num } from '../lib/format';

const DIAS_PLAZO = 30;
const saldo = (o: Operacion) => Math.round((o.total - o.pagado) * 100) / 100;
const estado = (o: Operacion) => saldo(o) <= 0 ? 'Pagado' : Date.now() - new Date(o.fecha).getTime() > DIAS_PLAZO * 864e5 ? 'Vencido' : 'Pendiente';

export function CuentasPendientes({ clase }: { clase: 'venta' | 'compra' }) {
  const s = useStore();
  const { usuario } = useAuth();
  const soloConsulta = esContador(usuario?.Rol);
  const cobrar = clase === 'venta';
  const persona = cobrar ? 'Cliente' : 'Proveedor';
  const [q, setQ] = useState('');
  const [filtro, setFiltro] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [abono, setAbono] = useState<{ o: Operacion; monto: string } | null>(null);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const creditos = s.enSucursal(cobrar ? s.ventas : s.compras).filter((o) => o.tipo === 'Crédito' && o.estado !== 'Anulado');
  const filas = creditos.filter((o) => coincide(o.tercero, q) && (!filtro || estado(o) === filtro) && enRango(o.fecha, desde, hasta));
  const monto = Number(abono?.monto);

  return (
    <>
      <PageHeader titulo={`Cuentas por ${cobrar ? 'cobrar' : 'pagar'}`} subtitulo={`Créditos y saldos pendientes. Vencen a los ${DIAS_PLAZO} días.`} />
      <div className="stats">
        <Stat label={`${persona}es con saldo`} valor={new Set(creditos.filter((o) => saldo(o) > 0).map((o) => o.tercero)).size} />
        <Stat label={`Total por ${cobrar ? 'cobrar' : 'pagar'}`} valor={bs(creditos.reduce((a, o) => a + saldo(o), 0))} tono="warn" />
        <Stat label={`Total ${cobrar ? 'cobrado' : 'pagado'}`} valor={bs(creditos.reduce((a, o) => a + o.pagado, 0))} tono="ok" />
      </div>
      <div className="card filters">
        <Field label={persona}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre o razón social…" /></Field>
        <Field label="Estado"><select value={filtro} onChange={(e) => setFiltro(e.target.value)}><option value="">Todos</option><option>Pendiente</option><option>Vencido</option><option>Pagado</option></select></Field>
        <Field label="Desde"><input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} /></Field>
        <Field label="Hasta"><input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} /></Field>
        <button className="btn" onClick={() => { setQ(''); setFiltro(''); setDesde(''); setHasta(''); }}>Limpiar</button>
      </div>
      <div className="card"><Table<Operacion> filas={filas} columnas={[
        { titulo: persona, celda: (o) => o.tercero }, { titulo: 'Fecha', celda: (o) => fecha(o.fecha) },
        { titulo: cobrar ? 'N.º venta' : 'N.º compra', celda: (o) => num(o.id) },
        { titulo: 'Detalle', celda: (o) => o.items.map((i) => i.nombre).join(', ') },
        { titulo: 'Total', num: true, celda: (o) => bs(o.total) }, { titulo: 'Pagado', num: true, celda: (o) => bs(o.pagado) },
        { titulo: 'Saldo', num: true, celda: (o) => bs(saldo(o)) }, { titulo: 'Estado', celda: (o) => <Badge>{estado(o)}</Badge> },
        ...(!soloConsulta ? [{ titulo: 'Acciones', celda: (o: Operacion) => <button className="btn small" disabled={saldo(o) <= 0} onClick={() => setAbono({ o, monto: '' })}>{cobrar ? 'Cobrar' : 'Pagar'}</button> }] : []),
      ]} /></div>
      {abono && (
        <Modal titulo={`Registrar ${cobrar ? 'cobro' : 'pago'}`} onClose={() => setAbono(null)}>
          <p>{abono.o.tercero} · saldo {bs(saldo(abono.o))}</p>
          <Field label="Monto (Bs)"><input autoFocus type="number" min="0.01" step="0.01" max={saldo(abono.o)} value={abono.monto} onChange={(e) => setAbono({ ...abono, monto: e.target.value })} /></Field>
          {error && <p className="bad" role="alert">{error}</p>}
          <div className="row end">
            <button className="btn" onClick={() => setAbono(null)}>Cancelar</button>
            <button className="btn primary" disabled={!(monto > 0 && monto <= saldo(abono.o)) || guardando} onClick={async () => {
              setGuardando(true);
              setError('');
              try {
                await s.abonar(clase, abono.o.id, monto);
                setAbono(null);
              } catch (e) {
                setError(e instanceof Error ? e.message : 'No se pudo registrar el pago.');
              } finally {
                setGuardando(false);
              }
            }}>{guardando ? 'Registrando…' : 'Registrar'}</button>
          </div>
        </Modal>
      )}
    </>
  );
}

import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { Badge, Field, PageHeader, Stat } from '../components/ui';
import { useStore } from '../data/store';
import { ahora, bs, enRango, exportarCsv } from '../lib/format';

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Grupo contable según el primer dígito del plan de cuentas. */
const GRUPOS: Record<string, string> = { '1': 'Activo', '2': 'Pasivo', '3': 'Patrimonio', '4': 'Cuentas de orden', '5': 'Ingresos', '6': 'Egresos' };
/** Naturaleza: los grupos 1, 4 y 6 son deudores; 2, 3 y 5 acreedores. */
const deudora = (codigo: string) => ['1', '4', '6'].includes(codigo[0]);

interface Saldo { codigo: string; nombre: string; debe: number; haber: number; deudor: number; acreedor: number }

function useSaldos(desde: string, hasta: string) {
  const s = useStore();
  return useMemo(() => {
    const acum = new Map<string, { debe: number; haber: number }>();
    s.enSucursal(s.asientos)
      .filter((a) => enRango(a.fecha, desde, hasta))
      .forEach((a) => a.lineas.forEach((l) => {
        const x = acum.get(l.codigo) ?? { debe: 0, haber: 0 };
        x.debe += l.debe;
        x.haber += l.haber;
        acum.set(l.codigo, x);
      }));
    const saldos: Saldo[] = [...acum]
      .map(([codigo, { debe, haber }]) => {
        const neto = r2(debe - haber);
        return {
          codigo,
          nombre: s.cuentas.find((c) => c.codigo === codigo)?.nombre ?? codigo,
          debe: r2(debe),
          haber: r2(haber),
          deudor: neto > 0 ? neto : 0,
          acreedor: neto < 0 ? -neto : 0,
        };
      })
      .sort((a, b) => a.codigo.localeCompare(b.codigo, undefined, { numeric: true }));
    return saldos;
  }, [s, desde, hasta]);
}

const total = (l: Saldo[], k: keyof Saldo) => r2(l.reduce((a, x) => a + (x[k] as number), 0));
/** Saldo de una cuenta según su naturaleza (positivo = saldo normal). */
const natural = (x: Saldo) => (deudora(x.codigo) ? x.deudor - x.acreedor : x.acreedor - x.deudor);

export function Estados() {
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState(() => ahora().slice(0, 10));
  const saldos = useSaldos(desde, hasta);

  const totDebe = total(saldos, 'debe');
  const totHaber = total(saldos, 'haber');
  const cuadra = totDebe === totHaber;

  const ingresos = saldos.filter((x) => x.codigo[0] === '5');
  const egresos = saldos.filter((x) => x.codigo[0] === '6');
  const ventasNetas = r2(ingresos.reduce((a, x) => a + natural(x), 0));
  const costo = r2(egresos.filter((x) => x.codigo.startsWith('6.1')).reduce((a, x) => a + natural(x), 0));
  const gastos = r2(egresos.filter((x) => !x.codigo.startsWith('6.1')).reduce((a, x) => a + natural(x), 0));
  const utilBruta = r2(ventasNetas - costo);
  const utilNeta = r2(utilBruta - gastos);

  // Los asientos solo imputan a cuentas de detalle, así que sumar por grupo no duplica saldos.
  const detalle = (g: string) => saldos.filter((x) => x.codigo[0] === g);
  const activo = r2(detalle('1').reduce((a, x) => a + natural(x), 0));
  const pasivo = r2(detalle('2').reduce((a, x) => a + natural(x), 0));
  const patrimonio = r2(detalle('3').reduce((a, x) => a + natural(x), 0));

  const exportar = () => exportarCsv('balance-comprobacion', [
    ['Código', 'Cuenta', 'Debe', 'Haber', 'Saldo deudor', 'Saldo acreedor'],
    ...saldos.map((x) => [x.codigo, x.nombre, x.debe.toFixed(2), x.haber.toFixed(2), x.deudor.toFixed(2), x.acreedor.toFixed(2)]),
    ['', 'TOTAL', totDebe.toFixed(2), totHaber.toFixed(2), total(saldos, 'deudor').toFixed(2), total(saldos, 'acreedor').toFixed(2)],
  ]);

  const linea = (titulo: string, valor: number, fuerte = false, tono = '') => (
    <p className={`row between${fuerte ? ' strong' : ''}`}><span>{titulo}</span><b className={tono}>{bs(valor)}</b></p>
  );

  return (
    <>
      <PageHeader titulo="Estados financieros" subtitulo="Balance de comprobación y estado de resultados a partir de los asientos contables">
        <button className="btn primary" onClick={() => window.print()}><Printer size={16} /> Imprimir</button>
        <button className="btn" onClick={exportar}><Download size={16} /> Exportar CSV</button>
      </PageHeader>
      <div className="card filters">
        <Field label="Desde"><input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} /></Field>
        <Field label="Hasta"><input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} /></Field>
        <button className="btn" onClick={() => { setDesde(''); setHasta(ahora().slice(0, 10)); }}>Limpiar</button>
      </div>
      <div className="stats">
        <Stat label="Activo" valor={bs(activo)} tono="info" />
        <Stat label="Pasivo" valor={bs(pasivo)} tono="warn" />
        <Stat label="Patrimonio" valor={bs(patrimonio)} />
        <Stat label="Utilidad neta" valor={bs(utilNeta)} tono={utilNeta >= 0 ? 'ok' : 'bad'} nota="Ingresos − costo − gastos" />
      </div>
      <div className="wide-left">
        <div className="card">
          <div className="row between">
            <h2>Balance de comprobación de sumas y saldos</h2>
            <Badge tono={cuadra ? 'ok' : 'bad'}>{cuadra ? 'Cuadra' : 'Descuadrado'}</Badge>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Código</th><th>Cuenta</th><th className="num">Debe</th><th className="num">Haber</th><th className="num">Saldo deudor</th><th className="num">Saldo acreedor</th></tr></thead>
              <tbody>
                {saldos.map((x) => (
                  <tr key={x.codigo}>
                    <td>{x.codigo}</td><td>{x.nombre} <small className="muted">· {GRUPOS[x.codigo[0]] ?? ''}</small></td>
                    <td className="num">{bs(x.debe)}</td><td className="num">{bs(x.haber)}</td>
                    <td className="num">{x.deudor ? bs(x.deudor) : '—'}</td><td className="num">{x.acreedor ? bs(x.acreedor) : '—'}</td>
                  </tr>
                ))}
                {!saldos.length && <tr><td colSpan={6} className="empty">No hay asientos en el periodo.</td></tr>}
              </tbody>
              {!!saldos.length && (
                <tfoot><tr><td colSpan={2}>Totales</td><td className="num">{bs(totDebe)}</td><td className="num">{bs(totHaber)}</td><td className="num">{bs(total(saldos, 'deudor'))}</td><td className="num">{bs(total(saldos, 'acreedor'))}</td></tr></tfoot>
              )}
            </table>
          </div>
        </div>
        <div className="card statement">
          <h2>Estado de resultados</h2>
          {linea('Ingresos por ventas', ventasNetas)}
          {linea('(−) Costo de mercadería vendida', costo)}
          <hr />
          {linea('Utilidad bruta', utilBruta, true)}
          {linea('(−) Gastos de operación', gastos)}
          <hr />
          {linea('Utilidad neta del periodo', utilNeta, true, utilNeta >= 0 ? 'ok' : 'bad')}
          <p className="muted"><small>Ingresos = grupo 5; costo = cuentas 6.1; gastos = resto del grupo 6.</small></p>
        </div>
      </div>
    </>
  );
}

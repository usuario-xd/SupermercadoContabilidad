import { useEffect, useState, type FormEvent } from 'react';
import { Pencil, RotateCw, Trash2, UserPlus } from 'lucide-react';
import { AvisoRepetidos, Badge, Field, IconButton, Modal, PageHeader, Stat, Table, type Column } from '../components/ui';
import { buscarRepetidos, repetidosGuardados, reglasUsuario, type DatosUsuario } from '../lib/duplicados';
import { coincide } from '../lib/format';
import { useAuth } from '../auth/AuthContext';
import { api } from '../lib/api';

interface Usuario {
  id: number;
  nombre: string;
  Celular: string;
  Ci: string;
  email: string;
  Rol: string;
  sucursal: string;
}

interface Sucursal {
  id: number;
  ubicacion: string;
}

interface NuevoUsuario {
  nombre: string;
  Celular: string;
  Ci: string;
  email: string;
  Contraseña: string;
  Rol: string;
  idSucursal: number | '';
}

const formularioVacio: NuevoUsuario = {
  nombre: '',
  Celular: '',
  Ci: '',
  email: '',
  Contraseña: '',
  Rol: '',
  idSucursal: '',
};

const soloDigitos = (v: string) => v.replace(/\D/g, '');
const ROLES = ['Administrador', 'Cajero', 'Almacenero', 'Contador'];

const columnasBase: Column<Usuario>[] = [
  { titulo: 'Nombre', celda: (usuario) => usuario.nombre },
  { titulo: 'CI', celda: (usuario) => usuario.Ci },
  { titulo: 'Celular', celda: (usuario) => usuario.Celular },
  { titulo: 'Correo', celda: (usuario) => usuario.email },
  { titulo: 'Rol', celda: (usuario) => <Badge tono="info">{usuario.Rol}</Badge> },
  { titulo: 'Sucursal', celda: (usuario) => usuario.sucursal },
];

export function Usuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [formulario, setFormulario] = useState(formularioVacio);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [recarga, setRecarga] = useState(0);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const { usuario: yo } = useAuth();
  const [q, setQ] = useState('');
  const [rolFiltro, setRolFiltro] = useState('');
  const [edicion, setEdicion] = useState<(NuevoUsuario & { id: number }) | null>(null);
  const [borrar, setBorrar] = useState<Usuario | null>(null);
  const [errorModal, setErrorModal] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const idSucursalDe = (u: Usuario) => sucursales.find((s) => s.ubicacion === u.sucursal)?.id ?? '';
  const filas = usuarios.filter((u) => coincide(`${u.nombre} ${u.Ci} ${u.email} ${u.Rol}`, q) && (!rolFiltro || u.Rol === rolFiltro));
  const roles = [...new Set([...ROLES, ...usuarios.map((u) => u.Rol)])];

  const avisosDe = (u: Omit<DatosUsuario, 'id'> & { id?: number }, existentes: Usuario[]) =>
    buscarRepetidos<DatosUsuario>({ ...u, id: u.id ?? 0 }, existentes, reglasUsuario, (x) => x.nombre);
  const avisosNuevo = avisosDe(formulario, usuarios);
  const avisosEdicion = edicion ? avisosDe(edicion, usuarios) : {};
  const hay = (avisos: object) => Object.keys(avisos).length > 0;
  /** Vuelve a consultar el servidor justo antes de guardar, por si otra persona registró el mismo dato. */
  const sigueRepetido = async (u: Omit<DatosUsuario, 'id'> & { id?: number }) => {
    const actuales = await api.get<Usuario[]>('/usuarios');
    setUsuarios(actuales);
    return hay(avisosDe(u, actuales));
  };

  const guardarEdicion = async (evento: FormEvent) => {
    evento.preventDefault();
    if (!edicion || hay(avisosEdicion)) return;
    setOcupado(true);
    setErrorModal('');
    try {
      if (await sigueRepetido(edicion)) return;
      const { id, Contraseña, idSucursal, ...resto } = edicion;
      await api.patch(`/usuarios/${id}`, { ...resto, ...(idSucursal !== '' ? { idSucursal: Number(idSucursal) } : {}), ...(Contraseña ? { Contraseña } : {}) });
      setEdicion(null);
      setMensaje('Usuario actualizado correctamente.');
      setRecarga((n) => n + 1);
    } catch (fallo) {
      setErrorModal(fallo instanceof Error ? fallo.message : 'No se pudo actualizar el usuario.');
    } finally {
      setOcupado(false);
    }
  };

  const eliminar = async () => {
    if (!borrar) return;
    setOcupado(true);
    setErrorModal('');
    try {
      await api.delete(`/usuarios/${borrar.id}`);
      setUsuarios((actuales) => actuales.filter((u) => u.id !== borrar.id));
      setBorrar(null);
      setMensaje('Usuario eliminado.');
    } catch (fallo) {
      setErrorModal(fallo instanceof Error ? fallo.message : 'No se pudo eliminar el usuario.');
    } finally {
      setOcupado(false);
    }
  };

  const columnas: Column<Usuario>[] = [...columnasBase, {
    titulo: 'Acciones',
    celda: (u) => (
      <div className="row tight">
        <IconButton label="Editar" tono="info" onClick={() => { setErrorModal(''); setEdicion({ id: u.id, nombre: u.nombre, Celular: u.Celular, Ci: u.Ci, email: u.email, Contraseña: '', Rol: u.Rol, idSucursal: idSucursalDe(u) }); }}><Pencil size={16} /></IconButton>
        {u.email !== yo?.email && <IconButton label="Eliminar" tono="bad" onClick={() => { setErrorModal(''); setBorrar(u); }}><Trash2 size={16} /></IconButton>}
      </div>
    ),
  }];

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError('');
    Promise.all([
      api.get<Usuario[]>('/usuarios'),
      api.get<Sucursal[]>('/sucursales'),
    ]).then(
      ([datosUsuarios, datosSucursales]) => {
        if (vigente) {
          setUsuarios(datosUsuarios);
          setSucursales(datosSucursales);
        }
      },
      (fallo: unknown) => {
        if (vigente) {
          setError(fallo instanceof Error ? fallo.message : 'No se pudieron cargar los usuarios.');
        }
      },
    ).finally(() => {
      if (vigente) setCargando(false);
    });
    return () => { vigente = false; };
  }, [recarga]);

  const crearUsuario = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (hay(avisosNuevo)) return;
    setGuardando(true);
    setError('');
    setMensaje('');
    try {
      if (await sigueRepetido(formulario)) return;
      const creado = await api.post<Usuario>('/usuarios', {
        ...formulario,
        idSucursal: Number(formulario.idSucursal),
      });
      setUsuarios((actuales) => [creado, ...actuales]);
      setFormulario(formularioVacio);
      setMensaje('Usuario creado correctamente.');
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo crear el usuario.');
    } finally {
      setGuardando(false);
    }
  };

  const cambiarCampo = (campo: keyof NuevoUsuario, valor: string) => {
    setFormulario((actual) => ({ ...actual, [campo]: valor }));
  };

  return (
    <>
      <PageHeader titulo="Usuarios" subtitulo="Crea y administra las cuentas del personal del supermercado" />
      <AvisoRepetidos repetidos={repetidosGuardados<DatosUsuario>(usuarios, reglasUsuario, (u) => u.nombre)} />
      <div className="stats">
        <Stat label="Usuarios" valor={usuarios.length} />
        {ROLES.slice(1).map((r) => <Stat key={r} label={`${r}s`} valor={usuarios.filter((u) => u.Rol.toLowerCase() === r.toLowerCase()).length} />)}
      </div>
      <section className="card">
        <h2>Crear usuario</h2>
        <form onSubmit={crearUsuario}>
          <div className="form-grid">
            <Field label="Nombre" aviso={avisosNuevo.nombre}>
              <input value={formulario.nombre} onChange={(e) => cambiarCampo('nombre', e.target.value)} required autoComplete="name" />
            </Field>
            <Field label="Carnet de identidad (CI)" aviso={avisosNuevo.Ci}>
              <input inputMode="numeric" value={formulario.Ci} onChange={(e) => cambiarCampo('Ci', soloDigitos(e.target.value))} required />
            </Field>
            <Field label="Celular" aviso={avisosNuevo.Celular}>
              <input type="tel" value={formulario.Celular} onChange={(e) => cambiarCampo('Celular', soloDigitos(e.target.value))} required autoComplete="tel" />
            </Field>
            <Field label="Correo electrónico" aviso={avisosNuevo.email}>
              <input type="email" value={formulario.email} onChange={(e) => cambiarCampo('email', e.target.value)} required autoComplete="email" />
            </Field>
            <Field label="Rol">
              <select value={formulario.Rol} onChange={(e) => cambiarCampo('Rol', e.target.value)} required>
                <option value="">Selecciona un rol</option>
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
            </Field>
            <Field label="Sucursal">
              <select
                value={formulario.idSucursal}
                onChange={(e) => setFormulario((actual) => ({
                  ...actual,
                  idSucursal: e.target.value ? Number(e.target.value) : '',
                }))}
                required
              >
                <option value="">Selecciona una sucursal</option>
                {sucursales.map((sucursal) => (
                  <option key={sucursal.id} value={sucursal.id}>{sucursal.ubicacion}</option>
                ))}
              </select>
            </Field>
            <Field label="Contraseña">
              <input type="password" value={formulario.Contraseña} onChange={(e) => cambiarCampo('Contraseña', e.target.value)} required autoComplete="new-password" />
            </Field>
          </div>
          {error && <p className="bad" role="alert">{error}</p>}
          {mensaje && <p className="ok" role="status">{mensaje}</p>}
          <div className="row end">
            <button type="submit" className="btn primary" disabled={guardando || hay(avisosNuevo)}>
              <UserPlus size={16} /> {guardando ? 'Creando…' : 'Crear usuario'}
            </button>
          </div>
        </form>
      </section>
      <section className="card">
        <div className="row between">
          <h2>Usuarios registrados</h2>
          <button type="button" className="btn small" onClick={() => setRecarga((actual) => actual + 1)} disabled={cargando}>
            <RotateCw size={15} /> Actualizar
          </button>
        </div>
        <div className="filters" style={{ marginBottom: 12 }}>
          <Field label="Buscar"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre, CI, correo…" /></Field>
          <Field label="Rol"><select value={rolFiltro} onChange={(e) => setRolFiltro(e.target.value)}><option value="">Todos</option>{roles.map((r) => <option key={r}>{r}</option>)}</select></Field>
        </div>
        <Table
          columnas={columnas}
          filas={filas}
          vacio={cargando ? 'Cargando usuarios…' : 'No hay usuarios registrados.'}
        />
      </section>
      {edicion && (
        <Modal titulo="Editar usuario" onClose={() => setEdicion(null)}>
          <form onSubmit={guardarEdicion}>
            <div className="form-grid">
              <Field label="Nombre" aviso={avisosEdicion.nombre}><input value={edicion.nombre} onChange={(e) => setEdicion({ ...edicion, nombre: e.target.value })} required /></Field>
              <Field label="CI" aviso={avisosEdicion.Ci}><input inputMode="numeric" value={edicion.Ci} onChange={(e) => setEdicion({ ...edicion, Ci: soloDigitos(e.target.value) })} required /></Field>
              <Field label="Celular" aviso={avisosEdicion.Celular}><input type="tel" value={edicion.Celular} onChange={(e) => setEdicion({ ...edicion, Celular: soloDigitos(e.target.value) })} required /></Field>
              <Field label="Correo" aviso={avisosEdicion.email}><input type="email" value={edicion.email} onChange={(e) => setEdicion({ ...edicion, email: e.target.value })} required /></Field>
              <Field label="Rol"><select value={edicion.Rol} onChange={(e) => setEdicion({ ...edicion, Rol: e.target.value })} required>{roles.map((r) => <option key={r}>{r}</option>)}</select></Field>
              <Field label="Sucursal"><select value={edicion.idSucursal} onChange={(e) => setEdicion({ ...edicion, idSucursal: e.target.value ? Number(e.target.value) : '' })} required>
                <option value="">Selecciona una sucursal</option>
                {sucursales.map((s) => <option key={s.id} value={s.id}>{s.ubicacion}</option>)}
              </select></Field>
              <Field label="Nueva contraseña (opcional)"><input type="password" value={edicion.Contraseña} onChange={(e) => setEdicion({ ...edicion, Contraseña: e.target.value })} autoComplete="new-password" placeholder="Dejar vacío para no cambiarla" /></Field>
            </div>
            {errorModal && <p className="bad" role="alert">{errorModal}</p>}
            <div className="row end">
              <button type="button" className="btn" onClick={() => setEdicion(null)}>Cancelar</button>
              <button type="submit" className="btn primary" disabled={ocupado || hay(avisosEdicion)}>{ocupado ? 'Guardando…' : 'Guardar cambios'}</button>
            </div>
          </form>
        </Modal>
      )}
      {borrar && (
        <Modal titulo="Eliminar usuario" onClose={() => setBorrar(null)}>
          <p>¿Eliminar a <b>{borrar.nombre}</b> ({borrar.email})? Esta acción no se puede deshacer.</p>
          {errorModal && <p className="bad" role="alert">{errorModal}</p>}
          <div className="row end">
            <button className="btn" onClick={() => setBorrar(null)}>Cancelar</button>
            <button className="btn danger" onClick={eliminar} disabled={ocupado}>{ocupado ? 'Eliminando…' : 'Eliminar'}</button>
          </div>
        </Modal>
      )}
    </>
  );
}

import { useEffect, useState, type FormEvent } from 'react';
import { RotateCw, UserPlus } from 'lucide-react';
import { Field, PageHeader, Table, type Column } from '../components/ui';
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

const columnas: Column<Usuario>[] = [
  { titulo: 'Nombre', celda: (usuario) => usuario.nombre },
  { titulo: 'CI', celda: (usuario) => usuario.Ci },
  { titulo: 'Celular', celda: (usuario) => usuario.Celular },
  { titulo: 'Correo', celda: (usuario) => usuario.email },
  { titulo: 'Rol', celda: (usuario) => usuario.Rol },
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
    setGuardando(true);
    setError('');
    setMensaje('');
    try {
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
      <PageHeader titulo="Usuarios" subtitulo="Crea cuentas para el personal del supermercado" />
      <section className="card">
        <h2>Crear usuario</h2>
        <form onSubmit={crearUsuario}>
          <div className="form-grid">
            <Field label="Nombre">
              <input value={formulario.nombre} onChange={(e) => cambiarCampo('nombre', e.target.value)} required autoComplete="name" />
            </Field>
            <Field label="Carnet de identidad (CI)">
              <input value={formulario.Ci} onChange={(e) => cambiarCampo('Ci', e.target.value)} required />
            </Field>
            <Field label="Celular">
              <input type="tel" value={formulario.Celular} onChange={(e) => cambiarCampo('Celular', e.target.value)} required autoComplete="tel" />
            </Field>
            <Field label="Correo electrónico">
              <input type="email" value={formulario.email} onChange={(e) => cambiarCampo('email', e.target.value)} required autoComplete="email" />
            </Field>
            <Field label="Rol">
              <input value={formulario.Rol} onChange={(e) => cambiarCampo('Rol', e.target.value)} required placeholder="Ej. Cajero" />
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
            <button type="submit" className="btn primary" disabled={guardando}>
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
        <Table
          columnas={columnas}
          filas={usuarios}
          vacio={cargando ? 'Cargando usuarios…' : 'No hay usuarios registrados.'}
        />
      </section>
    </>
  );
}

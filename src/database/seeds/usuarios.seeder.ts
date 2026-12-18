
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { DataSource } from 'typeorm';
import { hashPassword } from '../../common/password.util';

export async function seedUsuarios(dataSource: DataSource) {

  const usuarioRepository = dataSource.getRepository(Usuario);

  const usuarios = [
    { id: 1, nombre: 'Erick Agustin', Celular: '64671414', Ci: '10544413-Pt', email: 'agustinadministrador@gmail.com', Contraseña: 'agustinadministrador123', Rol: 'Administrador', idSucursal: null },
    { id: 2, nombre: 'Augusto Ventura', Celular: '16254862', Ci: '6245152-Ch', email: 'augustoalmacenero@gmail.com', Contraseña: 'augustoalmacenero123', Rol: 'Almacenero', idSucursal: null},
    { id: 3, nombre: 'abimelec Zeus', Celular: '85475963', Ci: '5267459-Ch', email: 'abimeleccontador@gmail.com', Contraseña: 'abimeleccontador123', Rol: 'Contador', idSucursal: null },
    { id: 4, nombre: 'Esvil Soux', Celular: '84593264', Ci: '8548629-Ch', email: 'esvilcajero@gmail.com', Contraseña: 'esvilcajero123', Rol: 'Cajero', idSucursal: null },
    { id: 5, nombre: 'Juan Villegas', Celular: '28467593', Ci: '2846759-Ch', email: 'juanalmacenero123@gmail.com', Contraseña: 'juanalmacenero123', Rol: 'Almacenero', idSucursal: null },
    { id: 6, nombre: 'Maria Lopez', Celular: '98765432', Ci: '1234567-Ch', email: 'mariacajero@gmail.com', Contraseña: 'mariacajero123', Rol: 'Cajero', idSucursal: null }
  ];

  for (const usuario of usuarios) {

    const existe = await usuarioRepository.findOne({
      where: { email: usuario.email },
    });

    if (!existe) {

      const passwordHash = await hashPassword(usuario.Contraseña);

      await usuarioRepository.save({
        ...usuario,
        Contraseña: passwordHash,
      });
    }
  }

  console.log('Usuarios cargados correctamente');
}

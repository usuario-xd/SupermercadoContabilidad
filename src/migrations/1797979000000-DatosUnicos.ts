import { MigrationInterface, QueryRunner } from 'typeorm';

const INDICES: { tabla: string; indice: string; columnas: string[] }[] = [
  { tabla: 'clientes', indice: 'UQ_clientes_ci', columnas: ['Ci'] },
  { tabla: 'clientes', indice: 'UQ_clientes_telefono', columnas: ['NumeroReferecnia'] },
  { tabla: 'clientes', indice: 'UQ_clientes_nombre', columnas: ['Nombre', 'Apellido'] },
  { tabla: 'provedoor', indice: 'UQ_provedoor_nit', columnas: ['Nit'] },
  { tabla: 'provedoor', indice: 'UQ_provedoor_telefono', columnas: ['telefono'] },
  { tabla: 'provedoor', indice: 'UQ_provedoor_nombre', columnas: ['nombre', 'apellido'] },
  { tabla: 'usuarios', indice: 'UQ_usuarios_nombre', columnas: ['nombre'] },
  { tabla: 'usuarios', indice: 'UQ_usuarios_ci', columnas: ['Ci'] },
  { tabla: 'usuarios', indice: 'UQ_usuarios_celular', columnas: ['Celular'] },
  { tabla: 'usuarios', indice: 'UQ_usuarios_email', columnas: ['email'] },
  { tabla: 'productos', indice: 'UQ_productos_nombre', columnas: ['nombre'] },
];

export class DatosUnicos1797979000000 implements MigrationInterface {
  name = 'DatosUnicos1797979000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Primero se revisa todo: si hay repetidos no se modifica nada y se indica cuáles corregir.
    const repetidos: string[] = [];
    for (const { tabla, columnas } of INDICES) {
      const campos = columnas.map((c) => `\`${c}\``).join(', ');
      const filas = (await queryRunner.query(
        `SELECT CONCAT_WS(' ', ${campos}) AS valor, GROUP_CONCAT(id) AS ids FROM \`${tabla}\` GROUP BY ${campos} HAVING COUNT(*) > 1`,
      )) as { valor: string; ids: string }[];
      for (const fila of filas) {
        repetidos.push(`- ${tabla} (${columnas.join(' + ')}): "${fila.valor}" en los id ${fila.ids}`);
      }
    }
    if (repetidos.length) {
      throw new Error(`Hay datos repetidos. Corrígelos y vuelve a ejecutar la migración:\n${repetidos.join('\n')}`);
    }

    // Texto en lugar de int: un NIT de 10 dígitos no cabe en un int.
    await queryRunner.query('ALTER TABLE `provedoor` MODIFY `telefono` varchar(255) NOT NULL, MODIFY `Nit` varchar(255) NOT NULL');
    await queryRunner.query('ALTER TABLE `usuarios` MODIFY `Celular` varchar(255) NOT NULL, MODIFY `Ci` varchar(255) NOT NULL');

    for (const { tabla, indice, columnas } of INDICES) {
      await queryRunner.query(`CREATE UNIQUE INDEX \`${indice}\` ON \`${tabla}\` (${columnas.map((c) => `\`${c}\``).join(', ')})`);
    }

    // Conserva la relación que antes se deducía por el nombre escrito en el proveedor.
    await queryRunner.query(`
      UPDATE \`productos\` producto
      JOIN \`provedoor\` proveedor ON TRIM(proveedor.\`Producto_que_provee\`) = TRIM(producto.\`nombre\`)
      SET producto.\`idProveedor\` = proveedor.\`id\`
      WHERE producto.\`idProveedor\` IS NULL`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const { tabla, indice } of [...INDICES].reverse()) {
      await queryRunner.query(`DROP INDEX \`${indice}\` ON \`${tabla}\``);
    }
  }
}

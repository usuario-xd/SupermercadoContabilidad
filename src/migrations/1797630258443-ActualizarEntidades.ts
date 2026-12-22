import { MigrationInterface, QueryRunner } from "typeorm";

export class ActualizarEntidades1797630258443 implements MigrationInterface {
    name = 'ActualizarEntidades1797630258443'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Las tablas ya existen si la base se creó con la migración 1797663826624 (versión que no se subió a Git).
        if (await queryRunner.hasTable('provedoor')) return;

        await queryRunner.query(`CREATE TABLE \`provedoor\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nombre\` varchar(255) NOT NULL, \`apellido\` varchar(255) NOT NULL, \`telefono\` varchar(255) NOT NULL, \`Correo\` varchar(255) NOT NULL, \`Nit\` varchar(255) NOT NULL, \`Producto_que_provee\` varchar(255) NOT NULL, \`estado\` varchar(255) NOT NULL DEFAULT 'Activo', PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`productos\` (\`id\` int NOT NULL AUTO_INCREMENT, \`codigo\` varchar(255) NOT NULL, \`nombre\` varchar(255) NOT NULL, \`categoria\` varchar(255) NOT NULL, \`precio\` decimal(10,2) NOT NULL DEFAULT '0.00', \`estado\` varchar(255) NOT NULL DEFAULT 'Disponible', \`fechaVencimiento\` date NOT NULL, \`fechaIngreso\` timestamp NOT NULL, \`idProveedor\` int NULL, UNIQUE INDEX \`IDX_2da210b34325c2319d784a32d4\` (\`codigo\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`estado-financiero\` (\`id\` int NOT NULL AUTO_INCREMENT, \`Periodo\` varchar(255) NOT NULL, \`Tipo\` varchar(255) NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`balance-comprovacion\` (\`id\` int NOT NULL AUTO_INCREMENT, \`FechaCorte\` datetime NOT NULL, \`TotalDeber\` decimal(10,2) NOT NULL DEFAULT '0.00', \`TotalHaber\` decimal(10,2) NOT NULL DEFAULT '0.00', \`idAsientoContable\` int NULL, \`idEstadoFinanciero\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`LibroDiario\` (\`id\` int NOT NULL AUTO_INCREMENT, \`FechaInicio\` datetime NOT NULL, \`FechaFin\` datetime NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`libroMayor\` (\`id\` int NOT NULL AUTO_INCREMENT, \`FechaInicio\` datetime NOT NULL, \`FechaFin\` datetime NOT NULL, \`idPlanCuenta\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`plan-cuentas\` (\`id\` int NOT NULL AUTO_INCREMENT, \`Codigo\` varchar(255) NOT NULL, \`Nombre\` varchar(255) NOT NULL, \`idAsientoContable\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`Asiento-Contable\` (\`id\` int NOT NULL AUTO_INCREMENT, \`Numero\` int NOT NULL, \`Fecha\` datetime NOT NULL, \`Descripcion\` varchar(255) NOT NULL, \`Origen\` varchar(255) NOT NULL, \`Estado\` varchar(255) NOT NULL, \`DetalleCuenta\` varchar(255) NOT NULL, \`Debe\` decimal(10,2) NOT NULL DEFAULT '0.00', \`Haber\` decimal(10,2) NOT NULL DEFAULT '0.00', \`Glosa\` varchar(255) NOT NULL, \`Tipo\` varchar(255) NOT NULL DEFAULT 'Ajuste', \`Sucursal\` varchar(255) NOT NULL DEFAULT '', \`lineas\` json NOT NULL, \`idUsuario\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`usuarios\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nombre\` varchar(255) NOT NULL, \`Celular\` varchar(255) NOT NULL, \`Ci\` varchar(255) NOT NULL, \`email\` varchar(255) NOT NULL, \`Contraseña\` varchar(255) NOT NULL, \`Rol\` varchar(255) NOT NULL, \`idSucursal\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`sucursales\` (\`id\` int NOT NULL AUTO_INCREMENT, \`ubicacion\` varchar(255) NOT NULL, \`tamaño\` varchar(255) NOT NULL, \`idInventario\` int NULL, UNIQUE INDEX \`REL_3e4cd52d3a4c394fc004208012\` (\`idInventario\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`inventarios\` (\`id\` int NOT NULL AUTO_INCREMENT, \`stock\` int NOT NULL, \`Precio\` decimal(10,2) NOT NULL DEFAULT '0.00', \`stockMinimo\` int NOT NULL, \`idUsuario\` int NULL, \`idProducto\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`detalleVenta\` (\`id\` int NOT NULL AUTO_INCREMENT, \`Cantidad\` int NOT NULL, \`PrecioUnitario\` decimal(10,2) NOT NULL DEFAULT '0.00', \`idInventario\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`factura\` (\`id\` int NOT NULL AUTO_INCREMENT, \`TipoFactura\` varchar(255) NOT NULL, \`RazonSocial\` varchar(255) NOT NULL, \`FechaEmision\` datetime NOT NULL, \`MontoTotal\` decimal(10,2) NOT NULL DEFAULT '0.00', \`idVenta\` int NULL, UNIQUE INDEX \`REL_7902af46aab579980c93ad5b66\` (\`idVenta\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`clientes\` (\`id\` int NOT NULL AUTO_INCREMENT, \`Nombre\` varchar(255) NOT NULL, \`Apellido\` varchar(255) NOT NULL, \`Ci\` varchar(255) NOT NULL, \`NumeroReferecnia\` int NOT NULL, \`Correo\` varchar(255) NOT NULL DEFAULT '', \`Credito\` int NOT NULL, \`FechaNacimineto\` datetime NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`ventas\` (\`id\` int NOT NULL AUTO_INCREMENT, \`Fecha\` datetime NOT NULL, \`Subtotal\` decimal(10,2) NOT NULL DEFAULT '0.00', \`Descuento\` decimal(10,2) NOT NULL DEFAULT '0.00', \`Total\` decimal(10,2) NOT NULL DEFAULT '0.00', \`Pagado\` decimal(10,2) NOT NULL DEFAULT '0.00', \`Recibido\` decimal(10,2) NOT NULL DEFAULT '0.00', \`TipoPago\` varchar(255) NOT NULL DEFAULT 'Contado', \`Estado\` varchar(255) NOT NULL DEFAULT 'Completado', \`Sucursal\` varchar(255) NOT NULL DEFAULT '', \`Vendedor\` varchar(255) NOT NULL DEFAULT '', \`Observaciones\` varchar(1000) NOT NULL DEFAULT '', \`Items\` json NULL, \`idCliente\` int NULL, \`idDetalleVenta\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`compras\` (\`id\` int NOT NULL AUTO_INCREMENT, \`Fecha\` datetime NOT NULL, \`Subtotal\` decimal(10,2) NOT NULL DEFAULT '0.00', \`Descuento\` decimal(10,2) NOT NULL DEFAULT '0.00', \`Total\` decimal(10,2) NOT NULL DEFAULT '0.00', \`Pagado\` decimal(10,2) NOT NULL DEFAULT '0.00', \`Recibido\` decimal(10,2) NOT NULL DEFAULT '0.00', \`TipoPago\` varchar(255) NOT NULL DEFAULT 'Contado', \`Estado\` varchar(255) NOT NULL DEFAULT 'Completado', \`Sucursal\` varchar(255) NOT NULL DEFAULT '', \`Vendedor\` varchar(255) NOT NULL DEFAULT '', \`Observaciones\` varchar(1000) NOT NULL DEFAULT '', \`Items\` json NOT NULL, \`idProveedor\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`productos\` ADD CONSTRAINT \`FK_efcd30fa53eda687d8c6e694d8d\` FOREIGN KEY (\`idProveedor\`) REFERENCES \`provedoor\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`balance-comprovacion\` ADD CONSTRAINT \`FK_cd1d8cb4f2bc8613cb8dffacf6c\` FOREIGN KEY (\`idAsientoContable\`) REFERENCES \`Asiento-Contable\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`balance-comprovacion\` ADD CONSTRAINT \`FK_c6549f2f4441d49e62581ba0035\` FOREIGN KEY (\`idEstadoFinanciero\`) REFERENCES \`estado-financiero\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`libroMayor\` ADD CONSTRAINT \`FK_3121feea3a6a44408d559ae888e\` FOREIGN KEY (\`idPlanCuenta\`) REFERENCES \`plan-cuentas\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`plan-cuentas\` ADD CONSTRAINT \`FK_0462abf651528c57231ab99dd5a\` FOREIGN KEY (\`idAsientoContable\`) REFERENCES \`Asiento-Contable\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`Asiento-Contable\` ADD CONSTRAINT \`FK_e694a2be8a1d948e9f7d61af2cf\` FOREIGN KEY (\`idUsuario\`) REFERENCES \`usuarios\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`usuarios\` ADD CONSTRAINT \`FK_7515ca4cfbd61285a8ef7344b7f\` FOREIGN KEY (\`idSucursal\`) REFERENCES \`sucursales\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`sucursales\` ADD CONSTRAINT \`FK_3e4cd52d3a4c394fc004208012d\` FOREIGN KEY (\`idInventario\`) REFERENCES \`inventarios\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`inventarios\` ADD CONSTRAINT \`FK_27f8897a90ea6058638e8bbcee0\` FOREIGN KEY (\`idUsuario\`) REFERENCES \`usuarios\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`inventarios\` ADD CONSTRAINT \`FK_c523a2f9d203d17f759e87338ea\` FOREIGN KEY (\`idProducto\`) REFERENCES \`productos\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`detalleVenta\` ADD CONSTRAINT \`FK_8c42fd0451c1bafef9d5eaf9af6\` FOREIGN KEY (\`idInventario\`) REFERENCES \`inventarios\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`factura\` ADD CONSTRAINT \`FK_7902af46aab579980c93ad5b661\` FOREIGN KEY (\`idVenta\`) REFERENCES \`ventas\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`ventas\` ADD CONSTRAINT \`FK_5414749e88d5381198e2e8844a0\` FOREIGN KEY (\`idCliente\`) REFERENCES \`clientes\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`ventas\` ADD CONSTRAINT \`FK_cfbe88d72f02102f55ebf97b39b\` FOREIGN KEY (\`idDetalleVenta\`) REFERENCES \`detalleVenta\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`compras\` ADD CONSTRAINT \`FK_f536028943ca01b4ea6ad533c5e\` FOREIGN KEY (\`idProveedor\`) REFERENCES \`provedoor\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`compras\` DROP FOREIGN KEY \`FK_f536028943ca01b4ea6ad533c5e\``);
        await queryRunner.query(`ALTER TABLE \`ventas\` DROP FOREIGN KEY \`FK_cfbe88d72f02102f55ebf97b39b\``);
        await queryRunner.query(`ALTER TABLE \`ventas\` DROP FOREIGN KEY \`FK_5414749e88d5381198e2e8844a0\``);
        await queryRunner.query(`ALTER TABLE \`factura\` DROP FOREIGN KEY \`FK_7902af46aab579980c93ad5b661\``);
        await queryRunner.query(`ALTER TABLE \`detalleVenta\` DROP FOREIGN KEY \`FK_8c42fd0451c1bafef9d5eaf9af6\``);
        await queryRunner.query(`ALTER TABLE \`inventarios\` DROP FOREIGN KEY \`FK_c523a2f9d203d17f759e87338ea\``);
        await queryRunner.query(`ALTER TABLE \`inventarios\` DROP FOREIGN KEY \`FK_27f8897a90ea6058638e8bbcee0\``);
        await queryRunner.query(`ALTER TABLE \`sucursales\` DROP FOREIGN KEY \`FK_3e4cd52d3a4c394fc004208012d\``);
        await queryRunner.query(`ALTER TABLE \`usuarios\` DROP FOREIGN KEY \`FK_7515ca4cfbd61285a8ef7344b7f\``);
        await queryRunner.query(`ALTER TABLE \`Asiento-Contable\` DROP FOREIGN KEY \`FK_e694a2be8a1d948e9f7d61af2cf\``);
        await queryRunner.query(`ALTER TABLE \`plan-cuentas\` DROP FOREIGN KEY \`FK_0462abf651528c57231ab99dd5a\``);
        await queryRunner.query(`ALTER TABLE \`libroMayor\` DROP FOREIGN KEY \`FK_3121feea3a6a44408d559ae888e\``);
        await queryRunner.query(`ALTER TABLE \`balance-comprovacion\` DROP FOREIGN KEY \`FK_c6549f2f4441d49e62581ba0035\``);
        await queryRunner.query(`ALTER TABLE \`balance-comprovacion\` DROP FOREIGN KEY \`FK_cd1d8cb4f2bc8613cb8dffacf6c\``);
        await queryRunner.query(`ALTER TABLE \`productos\` DROP FOREIGN KEY \`FK_efcd30fa53eda687d8c6e694d8d\``);
        await queryRunner.query(`DROP TABLE \`compras\``);
        await queryRunner.query(`DROP TABLE \`ventas\``);
        await queryRunner.query(`DROP TABLE \`clientes\``);
        await queryRunner.query(`DROP INDEX \`REL_7902af46aab579980c93ad5b66\` ON \`factura\``);
        await queryRunner.query(`DROP TABLE \`factura\``);
        await queryRunner.query(`DROP TABLE \`detalleVenta\``);
        await queryRunner.query(`DROP TABLE \`inventarios\``);
        await queryRunner.query(`DROP INDEX \`REL_3e4cd52d3a4c394fc004208012\` ON \`sucursales\``);
        await queryRunner.query(`DROP TABLE \`sucursales\``);
        await queryRunner.query(`DROP TABLE \`usuarios\``);
        await queryRunner.query(`DROP TABLE \`Asiento-Contable\``);
        await queryRunner.query(`DROP TABLE \`plan-cuentas\``);
        await queryRunner.query(`DROP TABLE \`libroMayor\``);
        await queryRunner.query(`DROP TABLE \`LibroDiario\``);
        await queryRunner.query(`DROP TABLE \`balance-comprovacion\``);
        await queryRunner.query(`DROP TABLE \`estado-financiero\``);
        await queryRunner.query(`DROP INDEX \`IDX_2da210b34325c2319d784a32d4\` ON \`productos\``);
        await queryRunner.query(`DROP TABLE \`productos\``);
        await queryRunner.query(`DROP TABLE \`provedoor\``);
    }

}

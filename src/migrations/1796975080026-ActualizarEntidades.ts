import { MigrationInterface, QueryRunner } from "typeorm";

export class ActualizarEntidades1796975080026 implements MigrationInterface {
    name = 'ActualizarEntidades1796975080026'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`clientes\` (\`id\` int NOT NULL AUTO_INCREMENT, \`Nombre\` varchar(255) NOT NULL, \`Apellido\` varchar(255) NOT NULL, \`Ci\` varchar(255) NOT NULL, \`NumeroReferecnia\` int NOT NULL, \`Credito\` int NOT NULL, \`FechaNacimineto\` datetime NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`ventas\` (\`id\` int NOT NULL AUTO_INCREMENT, \`Fecha\` datetime NOT NULL, \`Subtotal\` decimal(10,2) NOT NULL DEFAULT '0.00', \`idCliente\` int NULL, \`idDetalleVenta\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`detalleVenta\` (\`id\` int NOT NULL AUTO_INCREMENT, \`Cantidad\` int NOT NULL, \`PrecioUnitario\` decimal(10,2) NOT NULL DEFAULT '0.00', \`idInventario\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`libro-mayor\` (\`int\` int NOT NULL AUTO_INCREMENT, \`FechaInicio\` datetime NOT NULL, \`FechaFin\` datetime NOT NULL, \`idPlanCuenta\` int NULL, PRIMARY KEY (\`int\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`plan-cuentas\` (\`id\` int NOT NULL AUTO_INCREMENT, \`Codigo\` varchar(255) NOT NULL, \`Nombre\` varchar(255) NOT NULL, \`idAsientoContable\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`detalle-asiento\` (\`int\` int NOT NULL AUTO_INCREMENT, \`Debe\` decimal(10,2) NOT NULL DEFAULT '0.00', \`Haber\` decimal(10,2) NOT NULL DEFAULT '0.00', \`Glosa\` varchar(255) NOT NULL, \`idAsientoContable\` int NULL, \`idPlanCuenta\` int NULL, UNIQUE INDEX \`REL_c5fc37414214afc30f41eb5a73\` (\`idPlanCuenta\`), PRIMARY KEY (\`int\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`balance-comprovacion\` (\`int\` int NOT NULL AUTO_INCREMENT, \`FechaCorte\` datetime NOT NULL, \`TotalDeber\` decimal(10,2) NOT NULL DEFAULT '0.00', \`TotalHaber\` decimal(10,2) NOT NULL DEFAULT '0.00', \`idAsientoContable\` int NULL, PRIMARY KEY (\`int\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`Asiento-Contable\` (\`id\` int NOT NULL AUTO_INCREMENT, \`Numero\` int NOT NULL, \`Fecha\` datetime NOT NULL, \`Descripcion\` varchar(255) NOT NULL, \`Origen\` varchar(255) NOT NULL, \`Estado\` varchar(255) NOT NULL, \`idUsuario\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`estado-financiero\` (\`int\` int NOT NULL AUTO_INCREMENT, \`Periodo\` varchar(255) NOT NULL, \`Tipo\` varchar(255) NOT NULL, PRIMARY KEY (\`int\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`libro-diario\` (\`int\` int NOT NULL AUTO_INCREMENT, \`FechaInicio\` datetime NOT NULL, \`FechaFIn\` datetime NOT NULL, PRIMARY KEY (\`int\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`productos\` DROP FOREIGN KEY \`FK_efcd30fa53eda687d8c6e694d8d\``);
        await queryRunner.query(`ALTER TABLE \`productos\` CHANGE \`idProveedor\` \`idProveedor\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`sucursales\` DROP FOREIGN KEY \`FK_3e4cd52d3a4c394fc004208012d\``);
        await queryRunner.query(`ALTER TABLE \`sucursales\` CHANGE \`idInventario\` \`idInventario\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`inventarios\` DROP FOREIGN KEY \`FK_27f8897a90ea6058638e8bbcee0\``);
        await queryRunner.query(`ALTER TABLE \`inventarios\` DROP FOREIGN KEY \`FK_c523a2f9d203d17f759e87338ea\``);
        await queryRunner.query(`ALTER TABLE \`inventarios\` CHANGE \`idUsuario\` \`idUsuario\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`inventarios\` CHANGE \`idProducto\` \`idProducto\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`usuarios\` DROP FOREIGN KEY \`FK_7515ca4cfbd61285a8ef7344b7f\``);
        await queryRunner.query(`ALTER TABLE \`usuarios\` CHANGE \`idSucursal\` \`idSucursal\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`ventas\` ADD CONSTRAINT \`FK_5414749e88d5381198e2e8844a0\` FOREIGN KEY (\`idCliente\`) REFERENCES \`clientes\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`ventas\` ADD CONSTRAINT \`FK_cfbe88d72f02102f55ebf97b39b\` FOREIGN KEY (\`idDetalleVenta\`) REFERENCES \`detalleVenta\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`detalleVenta\` ADD CONSTRAINT \`FK_8c42fd0451c1bafef9d5eaf9af6\` FOREIGN KEY (\`idInventario\`) REFERENCES \`inventarios\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`productos\` ADD CONSTRAINT \`FK_efcd30fa53eda687d8c6e694d8d\` FOREIGN KEY (\`idProveedor\`) REFERENCES \`provedoor\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`sucursales\` ADD CONSTRAINT \`FK_3e4cd52d3a4c394fc004208012d\` FOREIGN KEY (\`idInventario\`) REFERENCES \`inventarios\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`inventarios\` ADD CONSTRAINT \`FK_27f8897a90ea6058638e8bbcee0\` FOREIGN KEY (\`idUsuario\`) REFERENCES \`usuarios\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`inventarios\` ADD CONSTRAINT \`FK_c523a2f9d203d17f759e87338ea\` FOREIGN KEY (\`idProducto\`) REFERENCES \`productos\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`usuarios\` ADD CONSTRAINT \`FK_7515ca4cfbd61285a8ef7344b7f\` FOREIGN KEY (\`idSucursal\`) REFERENCES \`sucursales\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`libro-mayor\` ADD CONSTRAINT \`FK_50243dfd60900e12fed6ec05214\` FOREIGN KEY (\`idPlanCuenta\`) REFERENCES \`plan-cuentas\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`plan-cuentas\` ADD CONSTRAINT \`FK_0462abf651528c57231ab99dd5a\` FOREIGN KEY (\`idAsientoContable\`) REFERENCES \`Asiento-Contable\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`detalle-asiento\` ADD CONSTRAINT \`FK_29012b6d43c85e977173ec2c34e\` FOREIGN KEY (\`idAsientoContable\`) REFERENCES \`Asiento-Contable\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`detalle-asiento\` ADD CONSTRAINT \`FK_c5fc37414214afc30f41eb5a73e\` FOREIGN KEY (\`idPlanCuenta\`) REFERENCES \`plan-cuentas\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`balance-comprovacion\` ADD CONSTRAINT \`FK_cd1d8cb4f2bc8613cb8dffacf6c\` FOREIGN KEY (\`idAsientoContable\`) REFERENCES \`Asiento-Contable\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`Asiento-Contable\` ADD CONSTRAINT \`FK_e694a2be8a1d948e9f7d61af2cf\` FOREIGN KEY (\`idUsuario\`) REFERENCES \`usuarios\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`Asiento-Contable\` DROP FOREIGN KEY \`FK_e694a2be8a1d948e9f7d61af2cf\``);
        await queryRunner.query(`ALTER TABLE \`balance-comprovacion\` DROP FOREIGN KEY \`FK_cd1d8cb4f2bc8613cb8dffacf6c\``);
        await queryRunner.query(`ALTER TABLE \`detalle-asiento\` DROP FOREIGN KEY \`FK_c5fc37414214afc30f41eb5a73e\``);
        await queryRunner.query(`ALTER TABLE \`detalle-asiento\` DROP FOREIGN KEY \`FK_29012b6d43c85e977173ec2c34e\``);
        await queryRunner.query(`ALTER TABLE \`plan-cuentas\` DROP FOREIGN KEY \`FK_0462abf651528c57231ab99dd5a\``);
        await queryRunner.query(`ALTER TABLE \`libro-mayor\` DROP FOREIGN KEY \`FK_50243dfd60900e12fed6ec05214\``);
        await queryRunner.query(`ALTER TABLE \`usuarios\` DROP FOREIGN KEY \`FK_7515ca4cfbd61285a8ef7344b7f\``);
        await queryRunner.query(`ALTER TABLE \`inventarios\` DROP FOREIGN KEY \`FK_c523a2f9d203d17f759e87338ea\``);
        await queryRunner.query(`ALTER TABLE \`inventarios\` DROP FOREIGN KEY \`FK_27f8897a90ea6058638e8bbcee0\``);
        await queryRunner.query(`ALTER TABLE \`sucursales\` DROP FOREIGN KEY \`FK_3e4cd52d3a4c394fc004208012d\``);
        await queryRunner.query(`ALTER TABLE \`productos\` DROP FOREIGN KEY \`FK_efcd30fa53eda687d8c6e694d8d\``);
        await queryRunner.query(`ALTER TABLE \`detalleVenta\` DROP FOREIGN KEY \`FK_8c42fd0451c1bafef9d5eaf9af6\``);
        await queryRunner.query(`ALTER TABLE \`ventas\` DROP FOREIGN KEY \`FK_cfbe88d72f02102f55ebf97b39b\``);
        await queryRunner.query(`ALTER TABLE \`ventas\` DROP FOREIGN KEY \`FK_5414749e88d5381198e2e8844a0\``);
        await queryRunner.query(`ALTER TABLE \`usuarios\` CHANGE \`idSucursal\` \`idSucursal\` int NULL DEFAULT 'NULL'`);
        await queryRunner.query(`ALTER TABLE \`usuarios\` ADD CONSTRAINT \`FK_7515ca4cfbd61285a8ef7344b7f\` FOREIGN KEY (\`idSucursal\`) REFERENCES \`sucursales\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`inventarios\` CHANGE \`idProducto\` \`idProducto\` int NULL DEFAULT 'NULL'`);
        await queryRunner.query(`ALTER TABLE \`inventarios\` CHANGE \`idUsuario\` \`idUsuario\` int NULL DEFAULT 'NULL'`);
        await queryRunner.query(`ALTER TABLE \`inventarios\` ADD CONSTRAINT \`FK_c523a2f9d203d17f759e87338ea\` FOREIGN KEY (\`idProducto\`) REFERENCES \`productos\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`inventarios\` ADD CONSTRAINT \`FK_27f8897a90ea6058638e8bbcee0\` FOREIGN KEY (\`idUsuario\`) REFERENCES \`usuarios\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`sucursales\` CHANGE \`idInventario\` \`idInventario\` int NULL DEFAULT 'NULL'`);
        await queryRunner.query(`ALTER TABLE \`sucursales\` ADD CONSTRAINT \`FK_3e4cd52d3a4c394fc004208012d\` FOREIGN KEY (\`idInventario\`) REFERENCES \`inventarios\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`productos\` CHANGE \`idProveedor\` \`idProveedor\` int NULL DEFAULT 'NULL'`);
        await queryRunner.query(`ALTER TABLE \`productos\` ADD CONSTRAINT \`FK_efcd30fa53eda687d8c6e694d8d\` FOREIGN KEY (\`idProveedor\`) REFERENCES \`provedoor\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`DROP TABLE \`libro-diario\``);
        await queryRunner.query(`DROP TABLE \`estado-financiero\``);
        await queryRunner.query(`DROP TABLE \`Asiento-Contable\``);
        await queryRunner.query(`DROP TABLE \`balance-comprovacion\``);
        await queryRunner.query(`DROP INDEX \`REL_c5fc37414214afc30f41eb5a73\` ON \`detalle-asiento\``);
        await queryRunner.query(`DROP TABLE \`detalle-asiento\``);
        await queryRunner.query(`DROP TABLE \`plan-cuentas\``);
        await queryRunner.query(`DROP TABLE \`libro-mayor\``);
        await queryRunner.query(`DROP TABLE \`detalleVenta\``);
        await queryRunner.query(`DROP TABLE \`ventas\``);
        await queryRunner.query(`DROP TABLE \`clientes\``);
    }

}

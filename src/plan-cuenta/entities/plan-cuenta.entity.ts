import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { DetalleAsiento } from "../../detalle-asiento/entities/detalle-asiento.entity";
import { AsientoContable } from "../../asiento-contable/entities/asiento-contable.entity";
import { LibroMayor } from "../../libro-mayor/entities/libro-mayor.entity";

@Entity('plan-cuentas')

export class PlanCuenta {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    Codigo: string;

    @Column()
    Nombre: string;

    @OneToOne(() => DetalleAsiento, DetalleAsiento => DetalleAsiento.PlanCuenta)
    DetalleAsiento: DetalleAsiento;

    @ManyToOne(() => AsientoContable, AsientoContable => AsientoContable.PlanCuenta)
    @JoinColumn({ name: 'idAsientoContable' })
    AsientoContable: AsientoContable;

    @OneToMany(() => LibroMayor, LibroMayor => LibroMayor.PlanCuenta)
    LibroMayor: LibroMayor[];

}

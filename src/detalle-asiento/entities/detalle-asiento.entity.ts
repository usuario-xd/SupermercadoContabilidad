import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { AsientoContable } from "../../asiento-contable/entities/asiento-contable.entity";
import { PlanCuenta } from "../../plan-cuenta/entities/plan-cuenta.entity";

@Entity('detalle-asiento')

export class DetalleAsiento {

    @PrimaryGeneratedColumn()
    int: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
    Debe: string;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
    Haber: string;

    @Column()
    Glosa: string;

    @ManyToOne(() => AsientoContable, AsientoContable => AsientoContable.DetalleAsiento)
    @JoinColumn({ name: 'idAsientoContable' })
    AsientoContable: AsientoContable;

    @OneToOne(() => PlanCuenta, PlanCuenta => PlanCuenta.DetalleAsiento)
    @JoinColumn({ name: 'idPlanCuenta' })
    PlanCuenta: PlanCuenta;


}

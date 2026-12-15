import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn } from "typeorm";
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


    @ManyToOne(() => AsientoContable, AsientoContable => AsientoContable.PlanCuenta)
    @JoinColumn({ name: 'idAsientoContable' })
    AsientoContable: AsientoContable;

    @OneToMany(() => LibroMayor, LibroMayor => LibroMayor.PlanCuenta)
    LibroMayor: LibroMayor[];

}

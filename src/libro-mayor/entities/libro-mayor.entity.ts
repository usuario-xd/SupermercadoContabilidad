import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { PlanCuenta } from "../../plan-cuenta/entities/plan-cuenta.entity";

@Entity('libro-mayor')

export class LibroMayor {

    @PrimaryGeneratedColumn()
    int: number;

    @Column()
    FechaInicio: Date;

    @Column()
    FechaFin: Date;

    @ManyToOne(() => PlanCuenta, PlanCuenta => PlanCuenta.LibroMayor)
    @JoinColumn({ name: 'idPlanCuenta' })
    PlanCuenta: PlanCuenta;
}

import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn,OneToMany } from "typeorm";
import { LibroDiario } from "../../libro-diario/entities/libro-diario.entity";
import { PlanCuenta } from "../../plan-cuenta/entities/plan-cuenta.entity";

@Entity('libroMayor')

export class LibroMayor {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    FechaInicio: Date;

    @Column()
    FechaFin: Date;

    @ManyToOne(() => PlanCuenta, PlanCuenta => PlanCuenta.LibroMayor)
    @JoinColumn({ name: 'idPlanCuenta' })
    PlanCuenta: PlanCuenta;

    @OneToMany(() => LibroDiario, LibroDiario => LibroDiario.LibroMayor)
    @JoinColumn({ name: 'idLibroDiario' })
    libroDiario: LibroDiario[];
}

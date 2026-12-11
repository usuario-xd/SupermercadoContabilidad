import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { AsientoContable } from "../../asiento-contable/entities/asiento-contable.entity";

@Entity('balance-comprovacion')

export class BalanceComprobacion {

    @PrimaryGeneratedColumn()
    int: number;

    @Column()
    FechaCorte: Date;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
    TotalDeber: string;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
    TotalHaber: string;

    @ManyToOne(() => AsientoContable, AsientoContable => AsientoContable.BalanceComprobacion)
    @JoinColumn({ name: 'idAsientoContable' })
    AsientoContable: AsientoContable;

}

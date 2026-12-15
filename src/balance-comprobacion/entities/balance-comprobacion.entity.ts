import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { AsientoContable } from "../../asiento-contable/entities/asiento-contable.entity";
import { EstadoFinanciero } from "../../estado-financiero/entities/estado-financiero.entity";

@Entity('balance-comprovacion')

export class BalanceComprobacion {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    FechaCorte: Date;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
    TotalDeber: string;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
    TotalHaber: string;

    @ManyToOne(() => AsientoContable, AsientoContable => AsientoContable.BalanceComprobacion)
    @JoinColumn({ name: 'idAsientoContable' })
    AsientoContable: AsientoContable;

    @ManyToOne(() => EstadoFinanciero, EstadoFinanciero => EstadoFinanciero.BalanceComprobacion)
    @JoinColumn({ name: 'idEstadoFinanciero' })
    EstadoFinanciero: EstadoFinanciero;

}

import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { BalanceComprobacion } from "../../balance-comprobacion/entities/balance-comprobacion.entity";

@Entity('estado-financiero')

export class EstadoFinanciero {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    Periodo: string;

    @Column()
    Tipo: string;

    @OneToMany(() => BalanceComprobacion, BalanceComprobacion => BalanceComprobacion.EstadoFinanciero)
    BalanceComprobacion: BalanceComprobacion[];
}

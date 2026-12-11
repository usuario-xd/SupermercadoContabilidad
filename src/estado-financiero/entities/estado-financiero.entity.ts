import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('estado-financiero')

export class EstadoFinanciero {

    @PrimaryGeneratedColumn()
    int: number;

    @Column()
    Periodo: string;

    @Column()
    Tipo: string;
}

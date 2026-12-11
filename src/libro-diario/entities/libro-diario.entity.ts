import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('libro-diario')

export class LibroDiario {

    @PrimaryGeneratedColumn()
    int: number;

    @Column()
    FechaInicio: Date;

    @Column()
    FechaFIn: Date;
}

import { Column, Entity, PrimaryGeneratedColumn, OneToMany } from "typeorm";
import { LibroMayor } from "../../libro-mayor/entities/libro-mayor.entity";

@Entity('LibroDiario')

export class LibroDiario {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    FechaInicio: Date;

    @Column()
    FechaFin: Date;

    @OneToMany(() => LibroMayor, LibroMayor => LibroMayor.libroDiario)
    LibroMayor: LibroMayor[];
}

import { Venta } from '../../venta/entities/venta.entity';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";

@Entity('clientes')
export class Cliente {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  Nombre: string;

  @Column()
  Apellido: string;

  @Column()
  Ci: string;

  @Column()
  NumeroReferecnia: number;

  @Column()
  Credito: number;

  @Column()
  FechaNacimineto: Date;

  @OneToMany(() => Venta, venta => venta.Cliente)
  Venta: Venta[];
}

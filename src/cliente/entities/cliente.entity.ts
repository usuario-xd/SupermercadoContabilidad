import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Venta } from '../../venta/entities/venta.entity';

@Entity('clientes')
@Index('UQ_clientes_ci', ['Ci'], { unique: true })
@Index('UQ_clientes_telefono', ['NumeroReferecnia'], { unique: true })
@Index('UQ_clientes_nombre', ['Nombre', 'Apellido'], { unique: true })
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

  @Column({ default: '' })
  Correo: string;

  @Column()
  Credito: number;

  @Column()
  FechaNacimineto: Date;

  @OneToMany(() => Venta, venta => venta.Cliente)
  Venta: Venta[];
}

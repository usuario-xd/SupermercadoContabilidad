import { Producto } from '../../producto/entities/producto.entity';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

@Entity('provedoor')
export class Proveedor {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column()
  apellido: string;

  @Column()
  telefono: string;

  @Column()
  Correo: string;

  @Column()
  Nit: string;

  @Column()
  Observaciones: string;

  @OneToMany(() => Producto, producto => producto.Proveedor)
  Producto: Producto[];
}

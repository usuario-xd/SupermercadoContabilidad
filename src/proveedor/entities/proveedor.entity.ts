import { Producto } from '../../producto/entities/producto.entity';
import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

@Entity('provedoor')
@Index('UQ_provedoor_nit', ['Nit'], { unique: true })
@Index('UQ_provedoor_telefono', ['telefono'], { unique: true })
@Index('UQ_provedoor_nombre', ['nombre', 'apellido'], { unique: true })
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
  Producto_que_provee: string;

  @Column({ default: 'Activo' })
  estado: string;

  @OneToMany(() => Producto, producto => producto.Proveedor)
  Producto: Producto[];
}

import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Inventario } from '../../inventario/entities/inventario.entity';
import { Proveedor } from '../../proveedor/entities/proveedor.entity';

@Entity('productos')
@Index('UQ_productos_nombre', ['nombre'], { unique: true })
export class Producto {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  codigo: string;

  @Column()
  nombre: string;

  @Column()
  categoria: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
  precio: string;

  @Column({ default: 'Disponible' })
  estado: string;

  @Column({ type: 'date' })
  fechaVencimiento: Date;

  @Column({ type: 'timestamp' })
  fechaIngreso: Date;

  // Un producto puede tener varios registros de inventario
  @OneToMany(() => Inventario, inventario => inventario.Producto)
  Inventario: Inventario[];

  // Muchos productos pueden pertenecer a un proveedor
  @ManyToOne(() => Proveedor, proveedor => proveedor.Producto)
  @JoinColumn({ name: 'idProveedor' })
  Proveedor: Proveedor;
}

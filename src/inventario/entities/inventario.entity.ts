import { DetalleVenta } from '../../detalle-venta/entities/detalle-venta.entity';
import { Producto } from '../../producto/entities/producto.entity';
import { Sucursale } from '../../sucursales/entities/sucursale.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('inventarios')
export class Inventario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  stock: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
  Precio: string;

  @Column()
  stockMinimo: number;

  @ManyToOne(() => Usuario, Usuario => Usuario.Inventario)
  @JoinColumn({ name: 'idUsuario'})
  Usuario: Usuario;



  @OneToMany(() => DetalleVenta, detalle => detalle.Inventario)
  DetalleVenta: DetalleVenta[];

  @ManyToOne(() => Producto, producto => producto.Inventario)
  @JoinColumn({ name: 'idProducto' })
  Producto: Producto;

  @OneToOne(() => Sucursale, sucursal => sucursal.inventario)
  Sucursal: Sucursale;
}

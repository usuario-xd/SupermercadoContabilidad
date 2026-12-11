import { Cliente } from '../../cliente/entities/cliente.entity';
import { DetalleVenta } from '../../detalle-venta/entities/detalle-venta.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity('ventas')
export class Venta {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  Fecha: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
  Subtotal: string;

  @ManyToOne(() => Cliente, cliente => cliente.Venta)
  @JoinColumn({ name: 'idCliente' })
  Cliente: Cliente;
////////////
  @ManyToOne(() => DetalleVenta, DetalleVenta => DetalleVenta.Venta)
  @JoinColumn({ name: 'idDetalleVenta' })
  DetalleVenta: DetalleVenta;
}

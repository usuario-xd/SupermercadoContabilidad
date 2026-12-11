import { Inventario } from '../../inventario/entities/inventario.entity';
import { Venta } from '../../venta/entities/venta.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  OneToMany
} from "typeorm";

@Entity('detalleVenta')
export class DetalleVenta {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  Cantidad: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
  PrecioUnitario: string;

  @ManyToOne(() => Inventario, inventario => inventario.DetalleVenta)
  @JoinColumn({ name: 'idInventario' })
  Inventario: Inventario;
////////////////




    @OneToMany(() => Venta, venta => venta.DetalleVenta)
    Venta: Venta[];
}

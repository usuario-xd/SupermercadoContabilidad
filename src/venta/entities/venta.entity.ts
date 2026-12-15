import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn} from "typeorm";
import { DetalleVenta } from '../../detalle-venta/entities/detalle-venta.entity';
import { Factura } from '../../facturas/entities/factura.entity';
import { Cliente } from '../../cliente/entities/cliente.entity';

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

  @OneToOne(() => Factura, factura => factura.Venta)
  Factura: Factura;
}

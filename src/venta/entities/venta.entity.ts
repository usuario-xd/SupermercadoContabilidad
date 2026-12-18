import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn} from "typeorm";
import { DetalleVenta } from '../../detalle-venta/entities/detalle-venta.entity';
import { Factura } from '../../facturas/entities/factura.entity';
import { Cliente } from '../../cliente/entities/cliente.entity';
import { OperacionItem } from '../../common/interfaces/operacion-item.interface';

@Entity('ventas')
export class Venta {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  Fecha: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
  Subtotal: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
  Descuento: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
  Total: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
  Pagado: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
  Recibido: string;

  @Column({ default: 'Contado' })
  TipoPago: string;

  @Column({ default: 'Completado' })
  Estado: string;

  @Column({ default: '' })
  Sucursal: string;

  @Column({ default: '' })
  Vendedor: string;

  @Column({ type: 'varchar', length: 1000, default: '' })
  Observaciones: string;

  @Column({ type: 'json', nullable: true })
  Items: OperacionItem[] | null;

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

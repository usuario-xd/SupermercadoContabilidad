import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { OperacionItem } from '../../common/interfaces/operacion-item.interface';
import { Proveedor } from '../../proveedor/entities/proveedor.entity';

@Entity('compras')
export class Compra {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'datetime' })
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

  @Column({ type: 'json' })
  Items: OperacionItem[];

  @ManyToOne(() => Proveedor, { nullable: false })
  @JoinColumn({ name: 'idProveedor' })
  Proveedor: Proveedor;
}

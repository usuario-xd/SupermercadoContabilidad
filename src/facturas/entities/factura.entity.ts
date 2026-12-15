import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn,  } from 'typeorm';
import { Venta } from '../../venta/entities/venta.entity';

@Entity('factura')
export class Factura {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    TipoFactura: string;

    @Column()
    RazonSocial: string;

    @Column()
    FechaEmision: Date;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
    MontoTotal: string;

    @OneToOne(() => Venta, venta => venta.Factura)
    @JoinColumn({ name: 'idVenta' })
    Venta: Venta;

}

import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { BalanceComprobacion } from "../../balance-comprobacion/entities/balance-comprobacion.entity";
import { PlanCuenta } from "../../plan-cuenta/entities/plan-cuenta.entity";

@Entity('Asiento-Contable')

export class AsientoContable {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    Numero: number;

    @Column()
    Fecha: Date;

    @Column()
    Descripcion: string;

    @Column()
    Origen: string;

    @Column()
    Estado: string;

    @Column()
    DetalleCuenta: string;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
    Debe: string;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
    Haber: string;

    @Column()
    Glosa: string;



    @ManyToOne(() => Usuario, Usuario => Usuario.AsientoContable)
    @JoinColumn({ name: 'idUsuario' })
    Usuario: Usuario;

    @OneToMany(() => BalanceComprobacion, BalanceComprobacion => BalanceComprobacion.AsientoContable)
    BalanceComprobacion: BalanceComprobacion[];
    
    @OneToMany(() => PlanCuenta, PlanCuenta => PlanCuenta.AsientoContable)
    PlanCuenta: PlanCuenta[];
}

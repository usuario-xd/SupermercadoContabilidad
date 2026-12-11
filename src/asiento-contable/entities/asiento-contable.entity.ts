import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { DetalleAsiento } from "../../detalle-asiento/entities/detalle-asiento.entity";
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

    @ManyToOne(() => Usuario, Usuario => Usuario.AsientoContable)
    @JoinColumn({ name: 'idUsuario' })
    Usuario: Usuario;

    @OneToMany(() => DetalleAsiento, DetalleAsiento => DetalleAsiento.AsientoContable)
    DetalleAsiento: DetalleAsiento[];

    @OneToMany(() => BalanceComprobacion, BalanceComprobacion => BalanceComprobacion.AsientoContable)
    BalanceComprobacion: BalanceComprobacion[];
    
    @OneToMany(() => PlanCuenta, PlanCuenta => PlanCuenta.AsientoContable)
    PlanCuenta: PlanCuenta[];
}

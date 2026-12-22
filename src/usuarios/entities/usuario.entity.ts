import { Inventario } from '../../inventario/entities/inventario.entity';
import { Sucursale } from '../../sucursales/entities/sucursale.entity';
import { AsientoContable } from '../../asiento-contable/entities/asiento-contable.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn,OneToMany } from 'typeorm';


@Entity('usuarios')
@Index('UQ_usuarios_nombre', ['nombre'], { unique: true })
@Index('UQ_usuarios_ci', ['Ci'], { unique: true })
@Index('UQ_usuarios_celular', ['Celular'], { unique: true })
@Index('UQ_usuarios_email', ['email'], { unique: true })
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column()
  Celular: string;

  @Column()
  Ci: string;

  @Column()
  email: string;

  @Column({ select: false })
  Contraseña: string;

  @Column()
  Rol: string;




  @OneToMany(() => Inventario, Inventario => Inventario.Usuario)
  Inventario: Inventario[];


  @ManyToOne(() => Sucursale, sucursal => sucursal.Usuario)
  @JoinColumn({ name: 'idSucursal' })
  Sucursal: Sucursale;

  @OneToMany(() => AsientoContable, AsientoContable => AsientoContable.Usuario)
  AsientoContable: AsientoContable[];
}

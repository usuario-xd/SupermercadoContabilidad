import { Inventario } from '../../inventario/entities/inventario.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';
import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('sucursales')
export class Sucursale {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  ubicacion: string;

  @Column()
  tamaño: string;

  @OneToMany(() => Usuario, usuario => usuario.Sucursal)
  Usuario: Usuario[];

  @OneToOne(() => Inventario, inventario => inventario.Sucursal)
  @JoinColumn({ name: 'idInventario' })
  inventario: Inventario;
}

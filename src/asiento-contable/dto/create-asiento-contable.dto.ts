import { AsientoLinea } from '../../common/interfaces/asiento-linea.interface';

export class CreateAsientoContableDto {

            Numero: number;
            Fecha: Date;
            Descripcion: string;
            Origen: string;
            Estado: string
            DetalleCuenta: string;
            Debe: string;
            Haber: string;
            Glosa: string;
            Tipo: string;
            Sucursal: string;
            lineas: AsientoLinea[];
}

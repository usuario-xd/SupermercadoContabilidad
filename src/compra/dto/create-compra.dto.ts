import { OperacionItem } from '../../common/interfaces/operacion-item.interface';

export class CreateCompraDto {
  Fecha: Date;
  Subtotal: string;
  Descuento: string;
  Total: string;
  Pagado: string;
  Recibido: string;
  TipoPago: string;
  Estado: string;
  Sucursal: string;
  Vendedor: string;
  Observaciones: string;
  idProveedor: number;
  Items: OperacionItem[];
}

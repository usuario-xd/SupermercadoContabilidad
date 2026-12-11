import { PartialType } from '@nestjs/mapped-types';
import { CreateDetalleAsientoDto } from './create-detalle-asiento.dto';

export class UpdateDetalleAsientoDto extends PartialType(CreateDetalleAsientoDto) {}

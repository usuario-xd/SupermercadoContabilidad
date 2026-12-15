import { PartialType } from '@nestjs/mapped-types';
import { CreateAsientoContableDto } from './create-asiento-contable.dto';

export class UpdateAsientoContableDto extends PartialType(CreateAsientoContableDto) {}

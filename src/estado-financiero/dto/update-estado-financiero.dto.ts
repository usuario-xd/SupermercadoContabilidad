import { PartialType } from '@nestjs/mapped-types';
import { CreateEstadoFinancieroDto } from './create-estado-financiero.dto';

export class UpdateEstadoFinancieroDto extends PartialType(CreateEstadoFinancieroDto) {}

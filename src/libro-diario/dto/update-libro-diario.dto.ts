import { PartialType } from '@nestjs/mapped-types';
import { CreateLibroDiarioDto } from './create-libro-diario.dto';

export class UpdateLibroDiarioDto extends PartialType(CreateLibroDiarioDto) {}

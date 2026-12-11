import { PartialType } from '@nestjs/mapped-types';
import { CreateLibroMayorDto } from './create-libro-mayor.dto';

export class UpdateLibroMayorDto extends PartialType(CreateLibroMayorDto) {}

import { PartialType } from '@nestjs/mapped-types';
import { CreateBalanceComprobacionDto } from './create-balance-comprobacion.dto';

export class UpdateBalanceComprobacionDto extends PartialType(CreateBalanceComprobacionDto) {}

import { Injectable } from '@nestjs/common';
import { CreateAsientoContableDto } from './dto/create-asiento-contable.dto';
import { UpdateAsientoContableDto } from './dto/update-asiento-contable.dto';

@Injectable()
export class AsientoContableService {
  create(createAsientoContableDto: CreateAsientoContableDto) {
    return 'This action adds a new asientoContable';
  }

  findAll() {
    return `This action returns all asientoContable`;
  }

  findOne(id: number) {
    return `This action returns a #${id} asientoContable`;
  }

  update(id: number, updateAsientoContableDto: UpdateAsientoContableDto) {
    return `This action updates a #${id} asientoContable`;
  }

  remove(id: number) {
    return `This action removes a #${id} asientoContable`;
  }
}

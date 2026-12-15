import { Injectable } from '@nestjs/common';
import { CreateLibroDiarioDto } from './dto/create-libro-diario.dto';
import { UpdateLibroDiarioDto } from './dto/update-libro-diario.dto';

@Injectable()
export class LibroDiarioService {
  create(createLibroDiarioDto: CreateLibroDiarioDto) {
    return 'This action adds a new libroDiario';
  }

  findAll() {
    return `This action returns all libroDiario`;
  }

  findOne(id: number) {
    return `This action returns a #${id} libroDiario`;
  }

  update(id: number, updateLibroDiarioDto: UpdateLibroDiarioDto) {
    return `This action updates a #${id} libroDiario`;
  }

  remove(id: number) {
    return `This action removes a #${id} libroDiario`;
  }
}

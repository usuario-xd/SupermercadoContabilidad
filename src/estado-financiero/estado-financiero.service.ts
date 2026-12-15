import { Injectable } from '@nestjs/common';
import { CreateEstadoFinancieroDto } from './dto/create-estado-financiero.dto';
import { UpdateEstadoFinancieroDto } from './dto/update-estado-financiero.dto';

@Injectable()
export class EstadoFinancieroService {
  create(createEstadoFinancieroDto: CreateEstadoFinancieroDto) {
    return 'This action adds a new estadoFinanciero';
  }

  findAll() {
    return `This action returns all estadoFinanciero`;
  }

  findOne(id: number) {
    return `This action returns a #${id} estadoFinanciero`;
  }

  update(id: number, updateEstadoFinancieroDto: UpdateEstadoFinancieroDto) {
    return `This action updates a #${id} estadoFinanciero`;
  }

  remove(id: number) {
    return `This action removes a #${id} estadoFinanciero`;
  }
}

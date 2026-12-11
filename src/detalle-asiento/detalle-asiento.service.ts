import { Injectable } from '@nestjs/common';
import { CreateDetalleAsientoDto } from './dto/create-detalle-asiento.dto';
import { UpdateDetalleAsientoDto } from './dto/update-detalle-asiento.dto';

@Injectable()
export class DetalleAsientoService {
  create(createDetalleAsientoDto: CreateDetalleAsientoDto) {
    return 'This action adds a new detalleAsiento';
  }

  findAll() {
    return `This action returns all detalleAsiento`;
  }

  findOne(id: number) {
    return `This action returns a #${id} detalleAsiento`;
  }

  update(id: number, updateDetalleAsientoDto: UpdateDetalleAsientoDto) {
    return `This action updates a #${id} detalleAsiento`;
  }

  remove(id: number) {
    return `This action removes a #${id} detalleAsiento`;
  }
}

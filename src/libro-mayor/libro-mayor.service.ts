import { Injectable } from '@nestjs/common';
import { CreateLibroMayorDto } from './dto/create-libro-mayor.dto';
import { UpdateLibroMayorDto } from './dto/update-libro-mayor.dto';

@Injectable()
export class LibroMayorService {
  create(createLibroMayorDto: CreateLibroMayorDto) {
    return 'This action adds a new libroMayor';
  }

  findAll() {
    return `This action returns all libroMayor`;
  }

  findOne(id: number) {
    return `This action returns a #${id} libroMayor`;
  }

  update(id: number, updateLibroMayorDto: UpdateLibroMayorDto) {
    return `This action updates a #${id} libroMayor`;
  }

  remove(id: number) {
    return `This action removes a #${id} libroMayor`;
  }
}

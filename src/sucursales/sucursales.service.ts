import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateSucursaleDto } from './dto/create-sucursale.dto';
import { UpdateSucursaleDto } from './dto/update-sucursale.dto';
import { Sucursale } from './entities/sucursale.entity';

@Injectable()
export class SucursalesService {
  constructor(
    @InjectRepository(Sucursale)
    private readonly sucursalesRepository: Repository<Sucursale>,
  ) {}

  create(createSucursaleDto: CreateSucursaleDto): Promise<Sucursale> {
    return this.sucursalesRepository.save(
      this.sucursalesRepository.create(createSucursaleDto),
    );
  }

  findAll(): Promise<Sucursale[]> {
    return this.sucursalesRepository.find();
  }

  async findOne(id: number): Promise<Sucursale> {
    const sucursal = await this.sucursalesRepository.findOneBy({ id });
    if (!sucursal) {
      throw new NotFoundException(`Sucursal con id ${id} no encontrada`);
    }
    return sucursal;
  }

  async update(
    id: number,
    updateSucursaleDto: UpdateSucursaleDto,
  ): Promise<Sucursale> {
    const sucursal = await this.findOne(id);
    return this.sucursalesRepository.save(
      this.sucursalesRepository.merge(sucursal, updateSucursaleDto),
    );
  }

  async remove(id: number) {
    const result = await this.sucursalesRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Sucursal con id ${id} no encontrada`);
    }
    return result;
  }
}

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateLibroMayorDto } from './dto/create-libro-mayor.dto';
import { UpdateLibroMayorDto } from './dto/update-libro-mayor.dto';
import { LibroMayor } from './entities/libro-mayor.entity';

@Injectable()
export class LibroMayorService {
  constructor(
    @InjectRepository(LibroMayor)
    private readonly libroMayorRepository: Repository<LibroMayor>,
  ) {}

  create(createLibroMayorDto: CreateLibroMayorDto): Promise<LibroMayor> {
    this.validatePeriod(
      createLibroMayorDto.FechaInicio,
      createLibroMayorDto.FechaFin,
    );
    return this.libroMayorRepository.save(
      this.libroMayorRepository.create(createLibroMayorDto),
    );
  }

  findAll(): Promise<LibroMayor[]> {
    return this.libroMayorRepository.find({
      relations: { PlanCuenta: true },
      order: { FechaInicio: 'ASC' },
    });
  }

  async findOne(id: number): Promise<LibroMayor> {
    const libroMayor = await this.libroMayorRepository.findOne({
      where: { id: id },
      relations: { PlanCuenta: true },
    });
    if (!libroMayor) {
      throw new NotFoundException(`Libro mayor con id ${id} no encontrado`);
    }
    return libroMayor;
  }

  async update(
    id: number,
    updateLibroMayorDto: UpdateLibroMayorDto,
  ): Promise<LibroMayor> {
    const libroMayor = await this.findOne(id);
    const updatedLibroMayor = this.libroMayorRepository.merge(
      libroMayor,
      updateLibroMayorDto,
    );
    this.validatePeriod(
      updatedLibroMayor.FechaInicio,
      updatedLibroMayor.FechaFin,
    );
    return this.libroMayorRepository.save(updatedLibroMayor);
  }

  async remove(id: number) {
    const result = await this.libroMayorRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Libro mayor con id ${id} no encontrado`);
    }
    return result;
  }

  private validatePeriod(start: Date, end: Date): void {
    const startTime = new Date(start).getTime();
    const endTime = new Date(end).getTime();
    if (
      Number.isNaN(startTime) ||
      Number.isNaN(endTime) ||
      startTime > endTime
    ) {
      throw new BadRequestException(
        'El período del libro mayor requiere fechas válidas y la fecha inicial no puede ser posterior a la final',
      );
    }
  }
}

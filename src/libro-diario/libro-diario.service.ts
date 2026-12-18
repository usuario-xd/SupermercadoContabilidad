import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateLibroDiarioDto } from './dto/create-libro-diario.dto';
import { UpdateLibroDiarioDto } from './dto/update-libro-diario.dto';
import { LibroDiario } from './entities/libro-diario.entity';

@Injectable()
export class LibroDiarioService {
  constructor(
    @InjectRepository(LibroDiario)
    private readonly libroDiarioRepository: Repository<LibroDiario>,
  ) {}

  create(createLibroDiarioDto: CreateLibroDiarioDto): Promise<LibroDiario> {
    this.validatePeriod(
      createLibroDiarioDto.FechaInicio,
      createLibroDiarioDto.FechaFIn,
    );
    return this.libroDiarioRepository.save(
      this.libroDiarioRepository.create(createLibroDiarioDto),
    );
  }

  findAll(): Promise<LibroDiario[]> {
    return this.libroDiarioRepository.find({ order: { FechaInicio: 'ASC' } });
  }

  async findOne(id: number): Promise<LibroDiario> {
    const libroDiario = await this.libroDiarioRepository.findOneBy({ id: id });
    if (!libroDiario) {
      throw new NotFoundException(`Libro diario con id ${id} no encontrado`);
    }
    return libroDiario;
  }

  async update(
    id: number,
    updateLibroDiarioDto: UpdateLibroDiarioDto,
  ): Promise<LibroDiario> {
    const libroDiario = await this.findOne(id);
    const updatedLibroDiario = this.libroDiarioRepository.merge(
      libroDiario,
      updateLibroDiarioDto,
    );
    this.validatePeriod(
      updatedLibroDiario.FechaInicio,
      updatedLibroDiario.FechaFin,
    );
    return this.libroDiarioRepository.save(updatedLibroDiario);
  }

  async remove(id: number) {
    const result = await this.libroDiarioRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Libro diario con id ${id} no encontrado`);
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
        'El período del libro diario requiere fechas válidas y la fecha inicial no puede ser posterior a la final',
      );
    }
  }
}

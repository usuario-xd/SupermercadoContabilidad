import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateEstadoFinancieroDto } from './dto/create-estado-financiero.dto';
import { UpdateEstadoFinancieroDto } from './dto/update-estado-financiero.dto';
import { EstadoFinanciero } from './entities/estado-financiero.entity';

@Injectable()
export class EstadoFinancieroService {
  constructor(
    @InjectRepository(EstadoFinanciero)
    private readonly estadoFinancieroRepository: Repository<EstadoFinanciero>,
  ) {}

  create(
    createEstadoFinancieroDto: CreateEstadoFinancieroDto,
  ): Promise<EstadoFinanciero> {
    return this.estadoFinancieroRepository.save(
      this.estadoFinancieroRepository.create(createEstadoFinancieroDto),
    );
  }

  findAll(): Promise<EstadoFinanciero[]> {
    return this.estadoFinancieroRepository.find({
      order: { Periodo: 'ASC', Tipo: 'ASC' },
    });
  }

  async findOne(id: number): Promise<EstadoFinanciero> {
    const estadoFinanciero = await this.estadoFinancieroRepository.findOneBy({
      id: id,
    });
    if (!estadoFinanciero) {
      throw new NotFoundException(
        `Estado financiero con id ${id} no encontrado`,
      );
    }
    return estadoFinanciero;
  }

  async update(
    id: number,
    updateEstadoFinancieroDto: UpdateEstadoFinancieroDto,
  ): Promise<EstadoFinanciero> {
    const estadoFinanciero = await this.findOne(id);
    return this.estadoFinancieroRepository.save(
      this.estadoFinancieroRepository.merge(
        estadoFinanciero,
        updateEstadoFinancieroDto,
      ),
    );
  }

  async remove(id: number) {
    const result = await this.estadoFinancieroRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(
        `Estado financiero con id ${id} no encontrado`,
      );
    }
    return result;
  }
}

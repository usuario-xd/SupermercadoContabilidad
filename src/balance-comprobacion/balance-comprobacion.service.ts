import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateBalanceComprobacionDto } from './dto/create-balance-comprobacion.dto';
import { UpdateBalanceComprobacionDto } from './dto/update-balance-comprobacion.dto';
import { BalanceComprobacion } from './entities/balance-comprobacion.entity';

@Injectable()
export class BalanceComprobacionService {
  constructor(
    @InjectRepository(BalanceComprobacion)
    private readonly balanceRepository: Repository<BalanceComprobacion>,
  ) {}

  create(
    createBalanceComprobacionDto: CreateBalanceComprobacionDto,
  ): Promise<BalanceComprobacion> {
    return this.balanceRepository.save(
      this.balanceRepository.create(createBalanceComprobacionDto),
    );
  }

  findAll(): Promise<BalanceComprobacion[]> {
    return this.balanceRepository.find({ order: { FechaCorte: 'ASC' } });
  }

  async findOne(id: number): Promise<BalanceComprobacion> {
    const balance = await this.balanceRepository.findOneBy({ id: id });
    if (!balance) {
      throw new NotFoundException(
        `Balance de comprobación con id ${id} no encontrado`,
      );
    }
    return balance;
  }

  async update(
    id: number,
    updateBalanceComprobacionDto: UpdateBalanceComprobacionDto,
  ): Promise<BalanceComprobacion> {
    const balance = await this.findOne(id);
    return this.balanceRepository.save(
      this.balanceRepository.merge(balance, updateBalanceComprobacionDto),
    );
  }

  async remove(id: number) {
    const result = await this.balanceRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(
        `Balance de comprobación con id ${id} no encontrado`,
      );
    }
    return result;
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePlanCuentaDto } from './dto/create-plan-cuenta.dto';
import { UpdatePlanCuentaDto } from './dto/update-plan-cuenta.dto';
import { PlanCuenta } from './entities/plan-cuenta.entity';

@Injectable()
export class PlanCuentaService {
  constructor(
    @InjectRepository(PlanCuenta)
    private readonly planCuentaRepository: Repository<PlanCuenta>,
  ) {}

  create(createPlanCuentaDto: CreatePlanCuentaDto): Promise<PlanCuenta> {
    return this.planCuentaRepository.save(
      this.planCuentaRepository.create(createPlanCuentaDto),
    );
  }

  findAll(): Promise<PlanCuenta[]> {
    return this.planCuentaRepository.find({ order: { Codigo: 'ASC' } });
  }

  async findOne(id: number): Promise<PlanCuenta> {
    const planCuenta = await this.planCuentaRepository.findOneBy({ id });
    if (!planCuenta) {
      throw new NotFoundException(`Cuenta con id ${id} no encontrada`);
    }
    return planCuenta;
  }

  async update(
    id: number,
    updatePlanCuentaDto: UpdatePlanCuentaDto,
  ): Promise<PlanCuenta> {
    const planCuenta = await this.findOne(id);
    return this.planCuentaRepository.save(
      this.planCuentaRepository.merge(planCuenta, updatePlanCuentaDto),
    );
  }

  async remove(id: number) {
    const result = await this.planCuentaRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Cuenta con id ${id} no encontrada`);
    }
    return result;
  }
}

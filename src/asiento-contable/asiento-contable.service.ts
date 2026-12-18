import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateAsientoContableDto } from './dto/create-asiento-contable.dto';
import { UpdateAsientoContableDto } from './dto/update-asiento-contable.dto';
import { AsientoContable } from './entities/asiento-contable.entity';

@Injectable()
export class AsientoContableService {
  constructor(
    @InjectRepository(AsientoContable)
    private readonly asientoContableRepository: Repository<AsientoContable>,
  ) {}

  create(
    createAsientoContableDto: CreateAsientoContableDto,
  ): Promise<AsientoContable> {
    const { Debe, Haber } = this.validarLineas(createAsientoContableDto.lineas);
    return this.asientoContableRepository.save(
      this.asientoContableRepository.create({
        ...createAsientoContableDto,
        Debe,
        Haber,
      }),
    );
  }

  findAll(): Promise<AsientoContable[]> {
    return this.asientoContableRepository.find({
      order: { Fecha: 'ASC', Numero: 'ASC' },
    });
  }

  async findOne(id: number): Promise<AsientoContable> {
    const asiento = await this.asientoContableRepository.findOneBy({ id });
    if (!asiento) {
      throw new NotFoundException(
        `Asiento contable con id ${id} no encontrado`,
      );
    }
    return asiento;
  }

  async update(
    id: number,
    updateAsientoContableDto: UpdateAsientoContableDto,
  ): Promise<AsientoContable> {
    const asiento = await this.findOne(id);
    const saldos = updateAsientoContableDto.lineas
      ? this.validarLineas(updateAsientoContableDto.lineas)
      : undefined;
    return this.asientoContableRepository.save(
      this.asientoContableRepository.merge(asiento, {
        ...updateAsientoContableDto,
        ...(saldos ?? {}),
      }),
    );
  }

  async remove(id: number) {
    const result = await this.asientoContableRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(
        `Asiento contable con id ${id} no encontrado`,
      );
    }
    return result;
  }

  private validarLineas(lineas: CreateAsientoContableDto['lineas']) {
    if (!lineas || lineas.length < 2) {
      throw new BadRequestException('El comprobante debe tener al menos dos líneas.');
    }

    let debe = 0;
    let haber = 0;
    for (const linea of lineas) {
      if (!linea.codigo || !Number.isFinite(linea.debe) || !Number.isFinite(linea.haber)
        || linea.debe < 0 || linea.haber < 0 || (linea.debe > 0) === (linea.haber > 0)) {
        throw new BadRequestException('Cada línea debe tener cuenta y un único importe positivo.');
      }
      debe += linea.debe;
      haber += linea.haber;
    }
    if (debe <= 0 || Math.round(debe * 100) !== Math.round(haber * 100)) {
      throw new BadRequestException('El total del Debe debe ser igual al total del Haber.');
    }
    return { Debe: debe.toFixed(2), Haber: haber.toFixed(2) };
  }
}

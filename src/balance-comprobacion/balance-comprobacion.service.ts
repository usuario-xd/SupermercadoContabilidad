import { Injectable } from '@nestjs/common';
import { CreateBalanceComprobacionDto } from './dto/create-balance-comprobacion.dto';
import { UpdateBalanceComprobacionDto } from './dto/update-balance-comprobacion.dto';

@Injectable()
export class BalanceComprobacionService {
  create(createBalanceComprobacionDto: CreateBalanceComprobacionDto) {
    return 'This action adds a new balanceComprobacion';
  }

  findAll() {
    return `This action returns all balanceComprobacion`;
  }

  findOne(id: number) {
    return `This action returns a #${id} balanceComprobacion`;
  }

  update(id: number, updateBalanceComprobacionDto: UpdateBalanceComprobacionDto) {
    return `This action updates a #${id} balanceComprobacion`;
  }

  remove(id: number) {
    return `This action removes a #${id} balanceComprobacion`;
  }
}

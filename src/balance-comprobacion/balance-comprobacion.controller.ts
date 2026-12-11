import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { BalanceComprobacionService } from './balance-comprobacion.service';
import { CreateBalanceComprobacionDto } from './dto/create-balance-comprobacion.dto';
import { UpdateBalanceComprobacionDto } from './dto/update-balance-comprobacion.dto';

@Controller('balance-comprobacion')
export class BalanceComprobacionController {
  constructor(private readonly balanceComprobacionService: BalanceComprobacionService) {}

  @Post()
  create(@Body() createBalanceComprobacionDto: CreateBalanceComprobacionDto) {
    return this.balanceComprobacionService.create(createBalanceComprobacionDto);
  }

  @Get()
  findAll() {
    return this.balanceComprobacionService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.balanceComprobacionService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBalanceComprobacionDto: UpdateBalanceComprobacionDto) {
    return this.balanceComprobacionService.update(+id, updateBalanceComprobacionDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.balanceComprobacionService.remove(+id);
  }
}

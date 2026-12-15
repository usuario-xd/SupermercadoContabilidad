import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AsientoContableService } from './asiento-contable.service';
import { CreateAsientoContableDto } from './dto/create-asiento-contable.dto';
import { UpdateAsientoContableDto } from './dto/update-asiento-contable.dto';

@Controller('asiento-contable')
export class AsientoContableController {
  constructor(private readonly asientoContableService: AsientoContableService) {}

  @Post()
  create(@Body() createAsientoContableDto: CreateAsientoContableDto) {
    return this.asientoContableService.create(createAsientoContableDto);
  }

  @Get()
  findAll() {
    return this.asientoContableService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.asientoContableService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAsientoContableDto: UpdateAsientoContableDto) {
    return this.asientoContableService.update(+id, updateAsientoContableDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.asientoContableService.remove(+id);
  }
}

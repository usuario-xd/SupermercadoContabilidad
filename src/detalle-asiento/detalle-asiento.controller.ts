import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { DetalleAsientoService } from './detalle-asiento.service';
import { CreateDetalleAsientoDto } from './dto/create-detalle-asiento.dto';
import { UpdateDetalleAsientoDto } from './dto/update-detalle-asiento.dto';

@Controller('detalle-asiento')
export class DetalleAsientoController {
  constructor(private readonly detalleAsientoService: DetalleAsientoService) {}

  @Post()
  create(@Body() createDetalleAsientoDto: CreateDetalleAsientoDto) {
    return this.detalleAsientoService.create(createDetalleAsientoDto);
  }

  @Get()
  findAll() {
    return this.detalleAsientoService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.detalleAsientoService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDetalleAsientoDto: UpdateDetalleAsientoDto) {
    return this.detalleAsientoService.update(+id, updateDetalleAsientoDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.detalleAsientoService.remove(+id);
  }
}

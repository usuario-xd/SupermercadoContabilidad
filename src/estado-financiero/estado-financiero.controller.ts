import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { EstadoFinancieroService } from './estado-financiero.service';
import { CreateEstadoFinancieroDto } from './dto/create-estado-financiero.dto';
import { UpdateEstadoFinancieroDto } from './dto/update-estado-financiero.dto';

@Controller('estado-financiero')
export class EstadoFinancieroController {
  constructor(private readonly estadoFinancieroService: EstadoFinancieroService) {}

  @Post()
  create(@Body() createEstadoFinancieroDto: CreateEstadoFinancieroDto) {
    return this.estadoFinancieroService.create(createEstadoFinancieroDto);
  }

  @Get()
  findAll() {
    return this.estadoFinancieroService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.estadoFinancieroService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateEstadoFinancieroDto: UpdateEstadoFinancieroDto) {
    return this.estadoFinancieroService.update(+id, updateEstadoFinancieroDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.estadoFinancieroService.remove(+id);
  }
}

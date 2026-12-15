import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { LibroDiarioService } from './libro-diario.service';
import { CreateLibroDiarioDto } from './dto/create-libro-diario.dto';
import { UpdateLibroDiarioDto } from './dto/update-libro-diario.dto';

@Controller('libro-diario')
export class LibroDiarioController {
  constructor(private readonly libroDiarioService: LibroDiarioService) {}

  @Post()
  create(@Body() createLibroDiarioDto: CreateLibroDiarioDto) {
    return this.libroDiarioService.create(createLibroDiarioDto);
  }

  @Get()
  findAll() {
    return this.libroDiarioService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.libroDiarioService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateLibroDiarioDto: UpdateLibroDiarioDto) {
    return this.libroDiarioService.update(+id, updateLibroDiarioDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.libroDiarioService.remove(+id);
  }
}

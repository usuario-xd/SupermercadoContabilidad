import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { LibroMayorService } from './libro-mayor.service';
import { CreateLibroMayorDto } from './dto/create-libro-mayor.dto';
import { UpdateLibroMayorDto } from './dto/update-libro-mayor.dto';

@Controller('libro-mayor')
export class LibroMayorController {
  constructor(private readonly libroMayorService: LibroMayorService) {}

  @Post()
  create(@Body() createLibroMayorDto: CreateLibroMayorDto) {
    return this.libroMayorService.create(createLibroMayorDto);
  }

  @Get()
  findAll() {
    return this.libroMayorService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.libroMayorService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateLibroMayorDto: UpdateLibroMayorDto) {
    return this.libroMayorService.update(+id, updateLibroMayorDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.libroMayorService.remove(+id);
  }
}

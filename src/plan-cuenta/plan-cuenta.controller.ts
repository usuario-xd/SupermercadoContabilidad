import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { PlanCuentaService } from './plan-cuenta.service';
import { CreatePlanCuentaDto } from './dto/create-plan-cuenta.dto';
import { UpdatePlanCuentaDto } from './dto/update-plan-cuenta.dto';

@Controller('plan-cuenta')
export class PlanCuentaController {
  constructor(private readonly planCuentaService: PlanCuentaService) {}

  @Post()
  create(@Body() createPlanCuentaDto: CreatePlanCuentaDto) {
    return this.planCuentaService.create(createPlanCuentaDto);
  }

  @Get()
  findAll() {
    return this.planCuentaService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.planCuentaService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePlanCuentaDto: UpdatePlanCuentaDto) {
    return this.planCuentaService.update(+id, updatePlanCuentaDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.planCuentaService.remove(+id);
  }
}

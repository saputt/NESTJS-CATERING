import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { MealService } from './meal.service';
import { CreateMealDto } from './dto/create-meal.dto';
import { UpdateMealDto } from './dto/update-meal.dto';
import { AdminGuard } from 'src/common/guards/admin.guard';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { MealByIdPipe } from './pipes/meal-by-id.pipe';
import type { MealPlan } from '@prisma/client';

@Controller('meals')
@UseGuards(JwtAuthGuard)
export class MealController {
  constructor(private readonly service: MealService) {}

  @Post()
  @UseGuards(AdminGuard)
  async createMeal(@Body() data: CreateMealDto) {
    const res = await this.service.createMeal(data);
    return {
      message: 'create meal success',
      data: res,
    };
  }

  @Get()
  async getAllMeals() {
    const res = await this.service.getAllMeals();
    return {
      message: 'get all meals success',
      data: res,
    };
  }

  @Get(':mealId')
  async getMeal(@Param('mealId', MealByIdPipe) mealData: MealPlan) {
    const res = await this.service.getMeal(mealData.id);
    return {
      message: `get meal with id : ${mealData.id} success`,
      data: res,
    };
  }

  @Patch(':mealId')
  @UseGuards(AdminGuard)
  async updateMeal(
    @Param('mealId', MealByIdPipe) mealData: MealPlan,
    @Body() data: UpdateMealDto,
  ) {
    const res = await this.service.updateMeal(mealData.id, data);
    return {
      message: `update meal with id : ${mealData.id} success`,
      data: res,
    };
  }

  @Delete(':mealId')
  @UseGuards(AdminGuard)
  async deleteMeal(@Param('mealId', MealByIdPipe) mealData: MealPlan) {
    const res = await this.service.deleteMeal(mealData.id);
    return {
      message: `delete meal with id : ${mealData.id} success`,
      data: res,
    };
  }
}

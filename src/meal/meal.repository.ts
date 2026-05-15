import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateMealDto } from './dto/create-meal.dto';

@Injectable()
export class MealRepository {
  constructor(private prisma: PrismaService) {}

  async getAllMeals() {
    return await this.prisma.mealPlan.findMany();
  }

  async getMeal(id: string) {
    return await this.prisma.mealPlan.findUnique({
      where: {
        id,
      },
      include: {
        testimonial: true,
      },
    });
  }

  async updateMeal(id: string, data: any) {
    return await this.prisma.mealPlan.update({
      where: { id },
      data,
    });
  }

  async deleteMeal(id: string) {
    return await this.prisma.mealPlan.delete({
      where: { id },
    });
  }

  async createMeal(data: CreateMealDto) {
    return await this.prisma.mealPlan.create({
      data,
    });
  }
}

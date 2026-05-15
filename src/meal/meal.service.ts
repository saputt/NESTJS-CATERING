import { Injectable, NotFoundException } from '@nestjs/common';
import { MealRepository } from './meal.repository';
import { UpdateMealDto } from './dto/update-meal.dto';
import { CreateMealDto } from './dto/create-meal.dto';

@Injectable()
export class MealService {
  constructor(private repo: MealRepository) {}

  async getAllMeals() {
    return this.repo.getAllMeals();
  }
  async getMeal(mealId: string) {
    return this.repo.getMeal(mealId);
  }
  async updateMeal(mealId: string, data: UpdateMealDto) {
    const isMealExist = await this.repo.getMeal(mealId);
    if (!isMealExist)
      throw new NotFoundException(`Meal with id : ${mealId} not found`);
    return this.repo.updateMeal(mealId, data);
  }
  async createMeal(data: CreateMealDto) {
    return this.repo.createMeal(data);
  }
  async deleteMeal(id: string) {
    const isMealExist = await this.repo.getMeal(id);
    if (!isMealExist)
      throw new NotFoundException(`Meal with id : ${id} not found`);
    return this.repo.deleteMeal(id);
  }
}

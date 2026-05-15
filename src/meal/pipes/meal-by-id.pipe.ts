import {
  ArgumentMetadata,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { MealRepository } from '../meal.repository';

@Injectable()
export class MealByIdPipe implements PipeTransform {
  constructor(private mealRepo: MealRepository) {}

  async transform(mealId: string) {
    const mealIsExist = await this.mealRepo.getMeal(mealId);

    if (!mealIsExist)
      throw new NotFoundException(`Meal with id : ${mealId} not found`);

    return mealIsExist;
  }
}

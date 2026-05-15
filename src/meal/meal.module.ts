import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { MealService } from './meal.service';
import { MealController } from './meal.controller';
import { MealRepository } from './meal.repository';
import { MealByIdPipe } from './pipes/meal-by-id.pipe';

@Module({
  providers: [MealService, MealRepository, MealByIdPipe],
  controllers: [MealController],
  imports: [PrismaModule],
  exports: [MealRepository, MealByIdPipe],
})
export class MealModule {}

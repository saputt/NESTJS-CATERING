import { Module } from '@nestjs/common';
import { TestimonialService } from './testimonial.service';
import { TestimonialController } from './testimonial.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { TestimonialRepository } from './testimonial.repository';
import { MealModule } from 'src/meal/meal.module';
import { TestimonialByIdPipe } from './pipes/testimonial-by-id.pipe';

@Module({
  controllers: [TestimonialController],
  providers: [TestimonialService, TestimonialRepository, TestimonialByIdPipe],
  imports: [PrismaModule, MealModule],
})
export class TestimonialModule {}

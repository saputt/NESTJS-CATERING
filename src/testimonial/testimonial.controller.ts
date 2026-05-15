import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { TestimonialService } from './testimonial.service';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';
import { UpdateTestimonialDto } from './dto/update-testimonial.dto';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { MealByIdPipe } from 'src/meal/pipes/meal-by-id.pipe';
import type { MealPlan, Testimonial } from '@prisma/client';
import { TestimonialByIdPipe } from './pipes/testimonial-by-id.pipe';

@Controller('testimonials')
@UseGuards(JwtAuthGuard)
export class TestimonialController {
  constructor(private readonly testimonialService: TestimonialService) {}

  @Post(':mealId')
  create(
    @Body() data: CreateTestimonialDto,
    @Param('mealId', MealByIdPipe) mealData: MealPlan,
    @GetUser('id') userId: string,
  ) {
    return this.testimonialService.create(data, mealData.id, userId);
  }

  @Patch(':testiId')
  update(
    @Param('testiId', TestimonialByIdPipe) testiData: Testimonial,
    @Body() data: UpdateTestimonialDto,
  ) {
    return this.testimonialService.update(testiData, data);
  }

  @Delete(':testiId')
  remove(@Param('id') id: string) {
    return this.testimonialService.remove(+id);
  }
}

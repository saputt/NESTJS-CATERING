import { Injectable } from '@nestjs/common';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';
import { UpdateTestimonialDto } from './dto/update-testimonial.dto';
import { TestimonialRepository } from './testimonial.repository';
import type { Testimonial } from '@prisma/client';

@Injectable()
export class TestimonialService {
  constructor(private repo: TestimonialRepository) {}

  async create(data: CreateTestimonialDto, mealId: string, userId: string) {
    const testimonialData = {
      review: data.review,
      rating: data.rating,
      userId,
      mealId,
    };
    return this.repo.createTestimonial(testimonialData);
  }

  update(testiData: Testimonial, data: UpdateTestimonialDto) {
    return this.repo;
  }

  remove(id: number) {
    return `This action removes a #${id} testimonial`;
  }
}

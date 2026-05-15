import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';
import { UpdateMealDto } from 'src/meal/dto/update-meal.dto';
import { connect } from 'http2';

interface CreateTestimonial {
  review: string;
  rating: number;
  userId: string;
  mealId: string;
}

@Injectable()
export class TestimonialRepository {
  constructor(private prisma: PrismaService) {}

  async getAllTestimonialMeal(mealId: string) {
    return this.prisma.testimonial.findMany({
      where: { mealId },
    });
  }

  async findTestiominialById(testiId: string) {
    return this.prisma.testimonial.findUnique({
      where: { id: testiId },
    });
  }

  async createTestimonial(data: CreateTestimonial) {
    return this.prisma.testimonial.create({
      data: {
        review: data.review,
        rating: data.rating,
        user: {
          connect: {
            id: data.userId,
          },
        },
        meal: {
          connect: {
            id: data.mealId,
          },
        },
      },
    });
  }

  async updateTestimonial(id: string, data: any) {
    return this.prisma.testimonial.update({
      where: { id },
      data,
    });
  }
}

import {
  ArgumentMetadata,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { TestimonialRepository } from '../testimonial.repository';

@Injectable()
export class TestimonialByIdPipe implements PipeTransform {
  constructor(private testiRepo: TestimonialRepository) {}

  async transform(testiId: string) {
    const isTestiExist = await this.testiRepo.findTestiominialById(testiId);
    if (!isTestiExist)
      throw new NotFoundException(`Testimonial with id : ${testiId} not found`);
    return isTestiExist;
  }
}

import {
  ArgumentMetadata,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { SubscriptionRepository } from '../subscription.repository';

@Injectable()
export class SubscriptionByIdPipe implements PipeTransform {
  constructor(private subsRepo: SubscriptionRepository) {}

  async transform(subsId: string) {
    const isSubsExist = await this.subsRepo.findSubscriptionById(subsId);
    if (!isSubsExist)
      throw new NotFoundException(`Subcription with id : ${subsId} not found`);
    return isSubsExist;
  }
}

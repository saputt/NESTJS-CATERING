import {
  BadRequestException,
  Injectable,
  NotAcceptableException,
} from '@nestjs/common';
import { SubscriptionRepository } from './subscription.repository';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { STATUSSUBS, Subscription } from '@prisma/client';

@Injectable()
export class SubscriptionService {
  constructor(private repoSubs: SubscriptionRepository) {}

  async subsMealPlan(
    mealId: string,
    userId: string,
    dataSub: CreateSubscriptionDto,
  ) {
    const now = new Date();
    const dayNow = now.getDay();
    const lastDay = Math.max(...dataSub.deliveryDay);
    const dayUntilLastOrder = lastDay - dayNow;

    const endDate = new Date();
    endDate.setDate(now.getDate() + dayUntilLastOrder);
    endDate.setHours(23, 59, 59, 999);

    const dataSubscription = {
      phoneNumber: dataSub.phoneNumber,
      mealType: dataSub.mealType,
      deliveryDay: dataSub.deliveryDay,
      allergies: dataSub.allergies,
      endDate,
    };

    return await this.repoSubs.createSubscription(
      dataSubscription,
      userId,
      mealId,
    );
  }

  async getAllSubscriptions(userId: string) {
    return this.repoSubs.findAllSubsctiptions(userId);
  }

  async pauseSubscription(
    subsData: Subscription,
    updateData: UpdateSubscriptionDto,
  ) {
    const pauseStart = new Date(updateData.pausePeriodeStart);
    const pauseEnd = new Date(updateData.pausePeriodeEnd);
    const gapMiliPause = pauseEnd.getTime() - pauseStart.getTime();
    const pauseDay = Math.ceil(gapMiliPause / (1000 * 60 * 60 * 24) + 1);

    if (pauseDay > 7)
      throw new BadRequestException('Pause cannot more than 7 days');

    const currentEndDate = new Date(subsData.endDate);
    currentEndDate.setDate(currentEndDate.getDate() + pauseDay);

    const deliveryDayAfter: Array<number> = [];

    subsData.deliveryDay.forEach((day) => {
      deliveryDayAfter.push(((day + pauseDay - 1) % 7) + 1);
    });

    const pauseData = {
      status: STATUSSUBS.PAUSE,
      endDate: currentEndDate,
      pausePeriodeStart: pauseStart,
      pausePeriodeEnd: pauseEnd,
      deliveryDay: deliveryDayAfter,
    };

    return this.repoSubs.pauseSubscription(pauseData, subsData.id);
  }

  async resumeSubscription(subsData: Subscription) {
    if (subsData.status !== STATUSSUBS.PAUSE)
      throw new NotAcceptableException(`Is already active`);
    if (!subsData.pausePeriodeEnd)
      throw new BadRequestException(`Pause is empty`);
    const timeNow = new Date().getTime();
    const timeSubEnd = new Date(subsData.pausePeriodeEnd).getTime();
    if (timeNow <= timeSubEnd)
      throw new NotAcceptableException(`Subscription cannot be resume`);
    return this.repoSubs.updateStatusSubscription(
      subsData.id,
      STATUSSUBS.ACTIVE,
    );
  }

  async cancelSubscription(subsData: Subscription) {
    if (subsData.status == STATUSSUBS.CANCEL)
      throw new NotAcceptableException(`Subcription is already canceled`);
    return this.repoSubs.updateStatusSubscription(
      subsData.id,
      STATUSSUBS.CANCEL,
    );
  }
}

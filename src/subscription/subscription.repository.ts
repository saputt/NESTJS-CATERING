import { Injectable } from '@nestjs/common';
import { MEALTYPE, STATUSSUBS } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';

interface CreateSubs {
  phoneNumber: string;
  mealType: MEALTYPE;
  deliveryDay: number;
  allergies: string[];
  endDate: Date;
  userId: string;
  mealId: string;
}

interface UpdateSubs {
  endDate?: Date;
  pausePeriodeStart?: Date;
  pausePeriodeEnd?: Date;
  status?: STATUSSUBS;
  deliveryDay?: number[];
}

@Injectable()
export class SubscriptionRepository {
  constructor(private prisma: PrismaService) {}

  async findSubscriptionById(subscriptionId: string) {
    return this.prisma.subscription.findUnique({
      where: { id: subscriptionId },
    });
  }

  async findAllSubsctiptions(userId: string) {
    return this.prisma.subscription.findMany({
      where: {
        userId,
      },
    });
  }

  async createSubscription(
    data: CreateSubscriptionDto,
    userId: string,
    mealId: string,
  ) {
    return this.prisma.subscription.create({
      data: {
        deliveryDay: data.deliveryDay,
        allergies: data.allergies,
        mealType: data.mealType,
        phoneNumber: data.phoneNumber,
        endDate: data.endDate,
        user: {
          connect: {
            id: userId,
          },
        },
        meal: {
          connect: {
            id: mealId,
          },
        },
      },
    });
  }

  async pauseSubscription(updateDate: UpdateSubs, subsId: string) {
    return this.prisma.subscription.update({
      where: { id: subsId },
      data: {
        pausePeriodeStart: updateDate.pausePeriodeStart,
        pausePeriodeEnd: updateDate.pausePeriodeEnd,
        endDate: updateDate.endDate,
        status: updateDate.status,
        deliveryDay: updateDate.deliveryDay,
      },
    });
  }

  async updateStatusSubscription(subsId: string, status: STATUSSUBS) {
    return this.prisma.subscription.update({
      where: { id: subsId },
      data: {
        status: status,
      },
    });
  }
}

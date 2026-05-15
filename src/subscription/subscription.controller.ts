import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { SubscriptionByIdPipe } from './pipes/subscription-by-id.pipe';
import type { MealPlan, Subscription } from '@prisma/client';
import { MealByIdPipe } from 'src/meal/pipes/meal-by-id.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';

@Controller('subscriptions')
@UseGuards(JwtAuthGuard)
export class SubscriptionController {
  constructor(private readonly service: SubscriptionService) {}

  @Post(':mealId')
  async subsMealPlan(
    @Param('mealId', MealByIdPipe) mealData: MealPlan,
    dataSub: CreateSubscriptionDto,
    @GetUser('id') userId: string,
  ) {
    const res = await this.service.subsMealPlan(mealData.id, userId, dataSub);
    return {
      message: `Subscribe meal with id : ${mealData.id} success`,
      data: res,
    };
  }

  @Get()
  async getAllSubscriptions(@GetUser('id') userId: string) {
    const res = await this.service.getAllSubscriptions(userId);
    return {
      message: 'Get all subscription',
      data: res,
    };
  }

  @Patch('pause/:subsId')
  async pauseSubscription(
    @Param('subsId', SubscriptionByIdPipe) subsData: Subscription,
    @Body() data: any,
  ) {
    const res = await this.service.pauseSubscription(subsData, data);
  }

  @Patch('resume/:subsId')
  async resumeSubscription(
    @Param('subsId', SubscriptionByIdPipe) subsData: Subscription,
  ) {
    const res = await this.service.resumeSubscription(subsData);
  }
}

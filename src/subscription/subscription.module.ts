import { Module } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { SubscriptionController } from './subscription.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { MealModule } from 'src/meal/meal.module';
import { SubscriptionByIdPipe } from './pipes/subscription-by-id.pipe';

@Module({
  controllers: [SubscriptionController],
  providers: [SubscriptionService, SubscriptionByIdPipe],
  imports: [PrismaModule, MealModule],
})
export class SubscriptionModule {}

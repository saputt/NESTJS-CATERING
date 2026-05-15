import { MEALTYPE } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsDate, IsEnum, IsNotEmpty, IsString } from 'class-validator';

export class CreateSubscriptionDto {
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @IsEnum(MEALTYPE)
  @IsNotEmpty()
  mealType: MEALTYPE;

  @IsNotEmpty()
  allergies: string[];

  @IsNotEmpty()
  deliveryDay: number[];

  @IsDate()
  @Type(() => Date)
  @IsNotEmpty()
  endDate: Date;
}

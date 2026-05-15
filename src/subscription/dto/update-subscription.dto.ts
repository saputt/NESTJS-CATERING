import { STATUSSUBS } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class UpdateSubscriptionDto {
  @IsOptional()
  @IsEnum(STATUSSUBS)
  status: STATUSSUBS;

  @IsOptional()
  @IsString()
  deliveryDay: number[];

  @IsOptional()
  @Type(() => Date)
  pausePeriodeStart: Date;

  @IsOptional()
  @Type(() => Date)
  pausePeriodeEnd: Date;
}

import { IsOptional } from 'class-validator';

export class CreateMomentImageDto {
  @IsOptional()
  description: string;
}

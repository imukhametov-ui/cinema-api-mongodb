
import { ApiProperty } from '@nestjs/swagger';
import {
  IsMongoId,
  IsISO8601,
  IsInt,
  Min,
} from 'class-validator';

export class CreateShowingDto {
  @ApiProperty({
    description: 'Existing film ObjectId',
    example: '507f1f77bcf86cd799439011',
    pattern: '^[a-fA-F0-9]{24}$',
  })
  @IsMongoId()
  filmId!: string;

  @ApiProperty({
    description: 'Existing hall ObjectId',
    example: '507f1f77bcf86cd799439012',
    pattern: '^[a-fA-F0-9]{24}$',
  })
  @IsMongoId()
  hallId!: string;

  @ApiProperty({
    example: '2030-12-25T18:00:00.000Z',
    description: 'Showing start time in ISO 8601 format',
    format: 'date-time',
  })
  @IsISO8601({ strict: true, strictSeparator: true })
  startsAt!: string;

  @ApiProperty({
    example: 25000,
    minimum: 1,
    description: 'Ticket price in kopecks',
  })
  @IsInt()
  @Min(1)
  price!: number;
}

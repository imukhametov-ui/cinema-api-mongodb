
import { ApiProperty } from '@nestjs/swagger';
import { ShowingDocument } from '../schemas/showing.schema';

export class ShowingResponseDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    pattern: '^[a-fA-F0-9]{24}$',
  })
  id!: string;

  @ApiProperty({
    example: '507f1f77bcf86cd799439012',
    pattern: '^[a-fA-F0-9]{24}$',
  })
  filmId!: string;

  @ApiProperty({
    example: '507f1f77bcf86cd799439013',
    pattern: '^[a-fA-F0-9]{24}$',
  })
  hallId!: string;

  @ApiProperty({
    example: '2030-12-25T18:00:00.000Z',
    format: 'date-time',
  })
  startsAt!: string;

  @ApiProperty({
    example: 25000,
    minimum: 1,
    description: 'Ticket price in kopecks',
  })
  price!: number;

  static fromDocument(
    showing: ShowingDocument,
  ): ShowingResponseDto {
    return {
      id: showing._id.toString(),
      filmId: showing.film.toString(),
      hallId: showing.hall.toString(),
      startsAt: showing.startsAt.toISOString(),
      price: showing.price,
    };
  }
}

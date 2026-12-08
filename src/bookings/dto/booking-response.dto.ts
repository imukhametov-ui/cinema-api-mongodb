
import { ApiProperty } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { SeatDto } from './seat.dto';

export class BookingResponseDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: 'Booking ObjectId',
    pattern: '^[a-fA-F0-9]{24}$',
  })
  id!: string;

  @ApiProperty({
    example: '507f1f77bcf86cd799439012',
    description: 'Showing ObjectId',
    pattern: '^[a-fA-F0-9]{24}$',
  })
  showingId!: string;

  @ApiProperty({
    type: [SeatDto],
    example: [
      { row: 2, seat: 5 },
      { row: 2, seat: 6 },
    ],
  })
  seats!: SeatDto[];

  @ApiProperty({
    example: 50000,
    minimum: 1,
    description: 'Total booking price in kopecks',
  })
  totalPrice!: number;

  @ApiProperty({
    example: '2026-12-08T12:00:00.000Z',
    format: 'date-time',
  })
  createdAt!: string;

  static fromDocument(
    booking: {
      _id: Types.ObjectId;
      seats: SeatDto[];
      totalPrice: number;
      createdAt: Date;
    },
    showingId: Types.ObjectId,
  ): BookingResponseDto {
    return {
      id: booking._id.toString(),
      showingId: showingId.toString(),
      seats: booking.seats.map((seat) => ({
        row: seat.row,
        seat: seat.seat,
      })),
      totalPrice: booking.totalPrice,
      createdAt: booking.createdAt.toISOString(),
    };
  }
}

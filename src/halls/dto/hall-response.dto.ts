
import { ApiProperty } from '@nestjs/swagger';
import { HallDocument } from '../schemas/hall.schema';

export class HallResponseDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: 'MongoDB ObjectId',
    pattern: '^[a-fA-F0-9]{24}$',
  })
  id!: string;

  @ApiProperty({ example: 'Hall 1' })
  name!: string;

  @ApiProperty({ example: 5, minimum: 1 })
  rows!: number;

  @ApiProperty({ example: 10, minimum: 1 })
  seatsPerRow!: number;

  static fromDocument(hall: HallDocument): HallResponseDto {
    return {
      id: hall._id.toString(),
      name: hall.name,
      rows: hall.rows,
      seatsPerRow: hall.seatsPerRow,
    };
  }
}

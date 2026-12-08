
import { ApiProperty } from '@nestjs/swagger';

export class ShowingSeatResponseDto {
  @ApiProperty({ example: 1, minimum: 1 })
  row!: number;

  @ApiProperty({ example: 3, minimum: 1 })
  seat!: number;

  @ApiProperty({ example: false })
  isBooked!: boolean;
}

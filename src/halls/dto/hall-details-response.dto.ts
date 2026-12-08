
import { ApiProperty } from '@nestjs/swagger';
import { HallResponseDto } from './hall-response.dto';

export class HallSeatResponseDto {
  @ApiProperty({ example: 1, minimum: 1 })
  row!: number;

  @ApiProperty({ example: 3, minimum: 1 })
  seat!: number;
}

export class HallDetailsResponseDto extends HallResponseDto {
  @ApiProperty({
    type: [HallSeatResponseDto],
    description: 'Dynamically generated hall seats',
  })
  seats!: HallSeatResponseDto[];
}

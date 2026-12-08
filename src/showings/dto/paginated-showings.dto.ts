
import { ApiProperty } from '@nestjs/swagger';
import { ShowingDetailsResponseDto } from './showing-details-response.dto';

export class PaginatedShowingsDto {
  @ApiProperty({ type: [ShowingDetailsResponseDto] })
  items!: ShowingDetailsResponseDto[];

  @ApiProperty({ example: 4, minimum: 0 })
  total!: number;

  @ApiProperty({ example: 1, minimum: 1 })
  page!: number;

  @ApiProperty({
    example: 20,
    minimum: 1,
    maximum: 100,
  })
  limit!: number;
}

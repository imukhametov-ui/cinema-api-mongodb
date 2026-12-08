
import { ApiProperty } from '@nestjs/swagger';
import { ShowingResponseDto } from './showing-response.dto';

export class ShowingDetailsResponseDto extends ShowingResponseDto {
  @ApiProperty({ example: 'Interstellar' })
  filmTitle!: string;

  @ApiProperty({ example: 'Hall A' })
  hallName!: string;
}

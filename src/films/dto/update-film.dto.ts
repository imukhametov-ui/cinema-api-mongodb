
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsString,
  IsNotEmpty,
  ValidateIf,
  Min,
  Max,
} from 'class-validator';

export class UpdateFilmDto {
  @ApiPropertyOptional({
    example: 'Interstellar',
    description: 'Film title',
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  title?: string;

  @ApiPropertyOptional({
    example: 169,
    description: 'Film duration in minutes',
    minimum: 1,
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1)
  durationMinutes?: number;

  @ApiPropertyOptional({
    example: 2014,
    description: 'Film release year',
    minimum: 1888,
    maximum: 2100,
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1888)
  @Max(2100)
  releaseYear?: number;
}

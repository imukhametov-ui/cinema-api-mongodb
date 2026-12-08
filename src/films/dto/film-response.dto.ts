
import { ApiProperty } from '@nestjs/swagger';
import { FilmDocument } from '../schemas/film.schema';

export class FilmResponseDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: 'MongoDB ObjectId',
    pattern: '^[a-fA-F0-9]{24}$',
  })
  id!: string;

  @ApiProperty({ example: 'Interstellar' })
  title!: string;

  @ApiProperty({ example: 169 })
  durationMinutes!: number;

  @ApiProperty({ example: 2014 })
  releaseYear!: number;

  static fromDocument(film: FilmDocument): FilmResponseDto {
    return {
      id: film._id.toString(),
      title: film.title,
      durationMinutes: film.durationMinutes,
      releaseYear: film.releaseYear,
    };
  }
}


import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Film } from './schemas/film.schema';
import { Showing } from '../showings/schemas/showing.schema';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { FilmResponseDto } from './dto/film-response.dto';

@Injectable()
export class FilmsService {
  constructor(
    @InjectModel(Film.name)
    private readonly filmsModel: Model<Film>,

    @InjectModel(Showing.name)
    private readonly showingsModel: Model<Showing>,
  ) {}

  async create(dto: CreateFilmDto): Promise<FilmResponseDto> {
    const film = await this.filmsModel.create(dto);

    return FilmResponseDto.fromDocument(film);
  }

  async findAll(): Promise<FilmResponseDto[]> {
    const films = await this.filmsModel.find().exec();

    return films.map((film) =>
      FilmResponseDto.fromDocument(film),
    );
  }

  async findOne(id: string): Promise<FilmResponseDto> {
    const film = await this.filmsModel.findById(id).exec();

    if (!film) {
      throw new NotFoundException('Film not found');
    }

    return FilmResponseDto.fromDocument(film);
  }

  async update(
    id: string,
    dto: UpdateFilmDto,
  ): Promise<FilmResponseDto> {
    const film = await this.filmsModel
      .findByIdAndUpdate(
        id,
        { $set: dto },
        {
          returnDocument: 'after',
          runValidators: true,
        },
      )
      .exec();

    if (!film) {
      throw new NotFoundException('Film not found');
    }

    return FilmResponseDto.fromDocument(film);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);

    const hasShowings = await this.showingsModel
      .exists({ film: id })
      .exec();

    if (hasShowings) {
      throw new ConflictException(
        'Cannot delete film with existing showings',
      );
    }

    const result = await this.filmsModel
      .deleteOne({ _id: id })
      .exec();

    if (result.deletedCount === 0) {
      throw new NotFoundException('Film not found');
    }
  }
}

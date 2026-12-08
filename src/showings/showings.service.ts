
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { FilmsService } from '../films/films.service';
import { HallsService } from '../halls/halls.service';

import { Showing } from './schemas/showing.schema';
import { CreateShowingDto } from './dto/create-showing.dto';
import { ShowingResponseDto } from './dto/showing-response.dto';
import { ShowingDetailsResponseDto } from './dto/showing-details-response.dto';
import { PaginatedShowingsDto } from './dto/paginated-showings.dto';
import { ShowingSeatResponseDto } from './dto/showing-seat-response.dto';

type PopulatedFilm = {
  _id: Types.ObjectId;
  title: string;
};

type PopulatedHall = {
  _id: Types.ObjectId;
  name: string;
};

type PopulatedShowing = {
  _id: Types.ObjectId;
  film: PopulatedFilm | null;
  hall: PopulatedHall | null;
  startsAt: Date;
  price: number;
};

@Injectable()
export class ShowingsService {
  constructor(
    @InjectModel(Showing.name)
    private readonly showingsModel: Model<Showing>,

    private readonly filmsService: FilmsService,
    private readonly hallsService: HallsService,
  ) {}

  async create(
    dto: CreateShowingDto,
  ): Promise<ShowingResponseDto> {
    this.validateObjectId(dto.filmId, 'filmId');
    this.validateObjectId(dto.hallId, 'hallId');

    const startsAt = new Date(dto.startsAt);

    if (
      Number.isNaN(startsAt.getTime()) ||
      startsAt.getTime() <= Date.now()
    ) {
      throw new BadRequestException(
        'Showing must start in the future',
      );
    }

    if (!Number.isInteger(dto.price) || dto.price <= 0) {
      throw new BadRequestException(
        'Price must be a positive integer',
      );
    }

    try {
      await this.filmsService.findOne(dto.filmId);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new BadRequestException('Film does not exist');
      }

      throw error;
    }

    const hall = await this.hallsService
      .findOne(dto.hallId)
      .catch((error) => {
        if (error instanceof NotFoundException) {
          throw new BadRequestException('Hall does not exist');
        }

        throw error;
      });

    const seats: {
      row: number;
      seat: number;
      bookingId: Types.ObjectId | null;
    }[] = [];

    for (let row = 1; row <= hall.rows; row++) {
      for (let seat = 1; seat <= hall.seatsPerRow; seat++) {
        seats.push({
          row,
          seat,
          bookingId: null,
        });
      }
    }

    const showing = await this.showingsModel.create({
      film: new Types.ObjectId(dto.filmId),
      hall: new Types.ObjectId(dto.hallId),
      startsAt,
      price: dto.price,
      seats,
      bookings: [],
    });

    return ShowingResponseDto.fromDocument(showing);
  }

  async findAll(
    filmId?: string,
    date?: string,
    page?: string,
    limit?: string,
    sort?: string,
  ): Promise<PaginatedShowingsDto> {
    const filter: {
      film?: Types.ObjectId;
      startsAt?: {
        $gte: Date;
        $lt: Date;
      };
    } = {};

    if (filmId !== undefined) {
      this.validateObjectId(filmId, 'filmId');

      filter.film = new Types.ObjectId(filmId);
    }

    if (date !== undefined) {
      const validFormat = /^\d{4}-\d{2}-\d{2}$/.test(date);
      const start = new Date(`${date}T00:00:00.000Z`);

      if (
        !validFormat ||
        Number.isNaN(start.getTime()) ||
        start.toISOString().slice(0, 10) !== date
      ) {
        throw new BadRequestException(
          'Invalid date. Expected YYYY-MM-DD',
        );
      }

      const end = new Date(
        start.getTime() + 24 * 60 * 60 * 1000,
      );

      filter.startsAt = {
        $gte: start,
        $lt: end,
      };
    }

    const currentPage = this.parsePositiveInteger(
      page,
      1,
      'page',
    );

    const currentLimit = this.parsePositiveInteger(
      limit,
      20,
      'limit',
      100,
    );

    if (
      sort !== undefined &&
      sort !== 'asc' &&
      sort !== 'desc'
    ) {
      throw new BadRequestException('Invalid sort');
    }

    const direction: 1 | -1 = sort === 'desc' ? -1 : 1;

    const skip = (currentPage - 1) * currentLimit;

    if (!Number.isSafeInteger(skip)) {
      throw new BadRequestException('Invalid page');
    }

    const [showings, total] = await Promise.all([
      this.showingsModel
        .find(filter)
        .select('-seats -bookings')
        .populate<{
          film: PopulatedFilm | null;
          hall: PopulatedHall | null;
        }>([
          { path: 'film', select: 'title' },
          { path: 'hall', select: 'name' },
        ])
        .sort({
          startsAt: direction,
          _id: direction,
        })
        .skip(skip)
        .limit(currentLimit)
        .exec(),

      this.showingsModel
        .countDocuments(filter)
        .exec(),
    ]);

    return {
      items: showings.map((showing) =>
        this.toDetailsResponse(showing),
      ),
      total,
      page: currentPage,
      limit: currentLimit,
    };
  }

  async findOne(
    id: string,
  ): Promise<ShowingDetailsResponseDto> {
    this.validateObjectId(id, 'id');

    const showing = await this.showingsModel
      .findById(id)
      .select('-seats -bookings')
      .populate<{
        film: PopulatedFilm | null;
        hall: PopulatedHall | null;
      }>([
        { path: 'film', select: 'title' },
        { path: 'hall', select: 'name' },
      ])
      .exec();

    if (!showing) {
      throw new NotFoundException('Showing not found');
    }

    return this.toDetailsResponse(showing);
  }

  async getSeats(
    id: string,
  ): Promise<ShowingSeatResponseDto[]> {
    this.validateObjectId(id, 'id');

    const showing = await this.showingsModel
      .findById(id)
      .select('seats')
      .exec();

    if (!showing) {
      throw new NotFoundException('Showing not found');
    }

    return showing.seats.map((seat) => ({
      row: seat.row,
      seat: seat.seat,
      isBooked: seat.bookingId != null,
    }));
  }

  private toDetailsResponse(
    showing: PopulatedShowing,
  ): ShowingDetailsResponseDto {
    if (!showing.film || !showing.hall) {
      throw new NotFoundException(
        'Showing references a missing film or hall',
      );
    }

    return {
      id: showing._id.toString(),
      filmId: showing.film._id.toString(),
      hallId: showing.hall._id.toString(),
      startsAt: showing.startsAt.toISOString(),
      price: showing.price,
      filmTitle: showing.film.title,
      hallName: showing.hall.name,
    };
  }

  private validateObjectId(
    value: string,
    name: string,
  ): void {
    if (
      typeof value !== 'string' ||
      !/^[a-fA-F0-9]{24}$/.test(value)
    ) {
      throw new BadRequestException(
        `Invalid ${name}: expected MongoDB ObjectId`,
      );
    }
  }

  private parsePositiveInteger(
    value: string | undefined,
    defaultValue: number,
    name: string,
    max?: number,
  ): number {
    if (value === undefined) {
      return defaultValue;
    }

    if (
      typeof value !== 'string' ||
      !/^[1-9]\d*$/.test(value)
    ) {
      throw new BadRequestException(`Invalid ${name}`);
    }

    const parsed = Number(value);

    if (
      !Number.isSafeInteger(parsed) ||
      (max !== undefined && parsed > max)
    ) {
      throw new BadRequestException(`Invalid ${name}`);
    }

    return parsed;
  }
}

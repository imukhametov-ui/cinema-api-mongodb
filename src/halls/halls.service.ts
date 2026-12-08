
import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Hall } from './schemas/hall.schema';
import { Showing } from '../showings/schemas/showing.schema';
import { CreateHallDto } from './dto/create-hall.dto';
import { HallResponseDto } from './dto/hall-response.dto';
import {
  HallDetailsResponseDto,
  HallSeatResponseDto,
} from './dto/hall-details-response.dto';

@Injectable()
export class HallsService {
  constructor(
    @InjectModel(Hall.name)
    private readonly hallsModel: Model<Hall>,

    @InjectModel(Showing.name)
    private readonly showingsModel: Model<Showing>,
  ) {}

  async create(dto: CreateHallDto): Promise<HallResponseDto> {
    try {
      const hall = await this.hallsModel.create(dto);

      return HallResponseDto.fromDocument(hall);
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new ConflictException(
          'Hall name already exists',
        );
      }

      throw error;
    }
  }

  async findAll(): Promise<HallResponseDto[]> {
    const halls = await this.hallsModel.find().exec();

    return halls.map((hall) =>
      HallResponseDto.fromDocument(hall),
    );
  }

  async findOne(id: string): Promise<HallResponseDto> {
    const hall = await this.hallsModel.findById(id).exec();

    if (!hall) {
      throw new NotFoundException('Hall not found');
    }

    return HallResponseDto.fromDocument(hall);
  }

  async findOneWithSeats(
    id: string,
  ): Promise<HallDetailsResponseDto> {
    const hall = await this.findOne(id);

    const seats: HallSeatResponseDto[] = [];

    for (let row = 1; row <= hall.rows; row++) {
      for (let seat = 1; seat <= hall.seatsPerRow; seat++) {
        seats.push({ row, seat });
      }
    }

    return {
      ...hall,
      seats,
    };
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);

    const hasShowings = await this.showingsModel
      .exists({ hall: id })
      .exec();

    if (hasShowings) {
      throw new ConflictException(
        'Cannot delete hall with existing showings',
      );
    }

    const result = await this.hallsModel
      .deleteOne({ _id: id })
      .exec();

    if (result.deletedCount === 0) {
      throw new NotFoundException('Hall not found');
    }
  }
}

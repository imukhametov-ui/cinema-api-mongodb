
import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Showing } from '../showings/schemas/showing.schema';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingResponseDto } from './dto/booking-response.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Showing.name)
    private readonly showingsModel: Model<Showing>,
  ) {}

  // Create booking atomically
  async create(
    showingId: string,
    dto: CreateBookingDto,
  ): Promise<BookingResponseDto> {
    this.validateObjectId(showingId);

    const showing = await this.showingsModel
      .findById(showingId)
      .select('price seats')
      .exec();

    if (!showing) {
      throw new NotFoundException('Showing not found');
    }

    if (!Array.isArray(dto.seats) || dto.seats.length === 0) {
      throw new BadRequestException('Seats must not be empty');
    }

    const requestedSeats = dto.seats;
    const uniqueSeats = new Set<string>();

    const existingSeats = new Set(
      showing.seats.map(
        (seat) => `${seat.row}:${seat.seat}`,
      ),
    );

    for (const seat of requestedSeats) {
      if (
        !seat ||
        !Number.isInteger(seat.row) ||
        !Number.isInteger(seat.seat) ||
        seat.row < 1 ||
        seat.seat < 1
      ) {
        throw new BadRequestException('Invalid seat coordinates');
      }

      const key = `${seat.row}:${seat.seat}`;

      if (uniqueSeats.has(key)) {
        throw new BadRequestException(
          'Duplicate seats in request',
        );
      }

      uniqueSeats.add(key);

      if (!existingSeats.has(key)) {
        throw new BadRequestException(
          'Seat is outside hall boundaries',
        );
      }
    }

    const bookingId = new Types.ObjectId();

    const booking = {
      _id: bookingId,
      seats: requestedSeats.map((seat) => ({
        row: seat.row,
        seat: seat.seat,
      })),
      totalPrice: requestedSeats.length * showing.price,
      createdAt: new Date(),
    };

    const result = await this.showingsModel
      .updateOne(
        {
          _id: new Types.ObjectId(showingId),
          $and: requestedSeats.map((seat) => ({
            seats: {
              $elemMatch: {
                row: seat.row,
                seat: seat.seat,
                bookingId: null,
              },
            },
          })),
        },
        {
          $set: {
            'seats.$[target].bookingId': bookingId,
          },
          $push: {
            bookings: booking,
          },
        },
        {
          arrayFilters: [
            {
              $or: requestedSeats.map((seat) => ({
                'target.row': seat.row,
                'target.seat': seat.seat,
              })),
            },
          ],
        },
      )
      .exec();

    if (result.matchedCount === 0) {
      throw new ConflictException(
        'One or more seats are already booked',
      );
    }

    return BookingResponseDto.fromDocument(
      booking,
      showing._id,
    );
  }

  // Get all bookings
  async findAll(): Promise<BookingResponseDto[]> {
    const showings = await this.showingsModel
      .find({
        'bookings.0': { $exists: true },
      })
      .select('bookings')
      .exec();

    return showings.flatMap((showing) =>
      showing.bookings.map((booking) =>
        BookingResponseDto.fromDocument(
          booking,
          showing._id,
        ),
      ),
    );
  }

  // Get bookings for a specific showing
  async findByShowing(
    showingId: string,
  ): Promise<BookingResponseDto[]> {
    this.validateObjectId(showingId);

    const showing = await this.showingsModel
      .findById(showingId)
      .select('bookings')
      .exec();

    if (!showing) {
      throw new NotFoundException('Showing not found');
    }

    return showing.bookings.map((booking) =>
      BookingResponseDto.fromDocument(
        booking,
        showing._id,
      ),
    );
  }

  // Cancel booking atomically
  async remove(id: string): Promise<void> {
    this.validateObjectId(id);

    const bookingId = new Types.ObjectId(id);

    const result = await this.showingsModel
      .updateOne(
        {
          'bookings._id': bookingId,
        },
        {
          $set: {
            'seats.$[target].bookingId': null,
          },
          $pull: {
            bookings: {
              _id: bookingId,
            },
          },
        },
        {
          arrayFilters: [
            {
              'target.bookingId': bookingId,
            },
          ],
        },
      )
      .exec();

    if (result.matchedCount === 0) {
      throw new NotFoundException('Booking not found');
    }
  }

  private validateObjectId(id: string): void {
    if (
      typeof id !== 'string' ||
      !/^[a-fA-F0-9]{24}$/.test(id)
    ) {
      throw new BadRequestException(
        'Invalid MongoDB ObjectId',
      );
    }
  }
}


import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';

import {
  Showing,
  ShowingSchema,
} from '../showings/schemas/showing.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Showing.name,
        schema: ShowingSchema,
      },
    ]),
  ],
  controllers: [BookingsController],
  providers: [BookingsService],
  exports: [BookingsService],
})
export class BookingsModule {}

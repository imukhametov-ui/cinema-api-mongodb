
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import {
  HydratedDocument,
  Schema as MongooseSchema,
  Types,
} from 'mongoose';

import { Film } from '../../films/schemas/film.schema';
import { Hall } from '../../halls/schemas/hall.schema';
import { ShowingSeat, ShowingSeatSchema } from './showing-seat.schema';
import { Booking, BookingSchema } from './booking.schema';

export type ShowingDocument = HydratedDocument<Showing>;

@Schema({
  collection: 'showings',
  versionKey: false,
})
export class Showing {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: Film.name,
    required: true,
  })
  film!: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: Hall.name,
    required: true,
  })
  hall!: Types.ObjectId;

  @Prop({
    type: Date,
    required: true,
  })
  startsAt!: Date;

  @Prop({
    type: Number,
    required: true,
    min: 1,
    validate: Number.isInteger,
  })
  price!: number;

  @Prop({
    type: [ShowingSeatSchema],
    required: true,
    default: [],
  })
  seats!: ShowingSeat[];

  @Prop({
    type: [BookingSchema],
    required: true,
    default: [],
  })
  bookings!: Booking[];
}

export const ShowingSchema =
  SchemaFactory.createForClass(Showing);

ShowingSchema.index({ startsAt: 1, _id: 1 });
ShowingSchema.index({ film: 1, startsAt: 1, _id: 1 });
ShowingSchema.index({ hall: 1 });
ShowingSchema.index({ 'bookings._id': 1 });

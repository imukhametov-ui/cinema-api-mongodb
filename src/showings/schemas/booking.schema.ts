
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';
import { BookingSeat, BookingSeatSchema } from './booking-seat.schema';

@Schema({ _id: false })
export class Booking {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    required: true,
  })
  _id!: Types.ObjectId;

  @Prop({
    type: [BookingSeatSchema],
    required: true,
    validate: (seats: BookingSeat[]) => seats.length > 0,
  })
  seats!: BookingSeat[];

  @Prop({
    type: Number,
    required: true,
    min: 1,
    validate: Number.isInteger,
  })
  totalPrice!: number;

  @Prop({
    type: Date,
    required: true,
  })
  createdAt!: Date;
}

export const BookingSchema =
  SchemaFactory.createForClass(Booking);

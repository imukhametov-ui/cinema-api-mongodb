
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';

@Schema({ _id: false })
export class ShowingSeat {
  @Prop({
    type: Number,
    required: true,
    min: 1,
    validate: Number.isInteger,
  })
  row!: number;

  @Prop({
    type: Number,
    required: true,
    min: 1,
    validate: Number.isInteger,
  })
  seat!: number;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    default: null,
  })
  bookingId!: Types.ObjectId | null;
}

export const ShowingSeatSchema =
  SchemaFactory.createForClass(ShowingSeat);

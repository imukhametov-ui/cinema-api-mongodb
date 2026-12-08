
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ _id: false })
export class BookingSeat {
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
}

export const BookingSeatSchema =
  SchemaFactory.createForClass(BookingSeat);


import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { ShowingsController } from './showings.controller';
import { ShowingsService } from './showings.service';
import { FilmsModule } from '../films/films.module';
import { HallsModule } from '../halls/halls.module';
import { Showing, ShowingSchema } from './schemas/showing.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Showing.name,
        schema: ShowingSchema,
      },
    ]),
    FilmsModule,
    HallsModule,
  ],
  controllers: [ShowingsController],
  providers: [ShowingsService],
  exports: [ShowingsService],
})
export class ShowingsModule {}

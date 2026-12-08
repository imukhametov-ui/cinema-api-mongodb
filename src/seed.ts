
import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { AppModule } from './app.module';
import { Film } from './films/schemas/film.schema';
import { Hall } from './halls/schemas/hall.schema';
import { Showing } from './showings/schemas/showing.schema';
import { BookingsService } from './bookings/bookings.service';

async function seed() {
  const app = await NestFactory.createApplicationContext(
    AppModule,
  );

  try {
    const filmModel = app.get<Model<Film>>(
      getModelToken(Film.name),
    );

    const hallModel = app.get<Model<Hall>>(
      getModelToken(Hall.name),
    );

    const showingModel = app.get<Model<Showing>>(
      getModelToken(Showing.name),
    );

    const bookingsService = app.get(BookingsService);

    await Promise.all([
      filmModel.init(),
      hallModel.init(),
      showingModel.init(),
    ]);

    // Films
    const filmData = [
      {
        title: 'Interstellar',
        durationMinutes: 169,
        releaseYear: 2014,
      },
      {
        title: 'Inception',
        durationMinutes: 148,
        releaseYear: 2010,
      },
    ];

    const films = await Promise.all(
      filmData.map((data) =>
        filmModel.findOneAndUpdate(
          { title: data.title },
          { $setOnInsert: data },
          {
            upsert: true,
            returnDocument: 'after',
            runValidators: true,
          },
        ).exec(),
      ),
    );

    // Halls
    const hallData = [
      { name: 'Hall A', rows: 5, seatsPerRow: 10 },
      { name: 'Hall B', rows: 8, seatsPerRow: 12 },
    ];

    const halls = await Promise.all(
      hallData.map((data) =>
        hallModel.findOneAndUpdate(
          { name: data.name },
          { $setOnInsert: data },
          {
            upsert: true,
            returnDocument: 'after',
            runValidators: true,
          },
        ).exec(),
      ),
    );

    // Showings
    const showingData = [
      {
        film: films[0]._id,
        hall: halls[0],
        startsAt: new Date('2030-12-25T18:00:00Z'),
        price: 25000,
      },
      {
        film: films[1]._id,
        hall: halls[1],
        startsAt: new Date('2030-12-26T19:00:00Z'),
        price: 22000,
      },
      {
        film: films[0]._id,
        hall: halls[1],
        startsAt: new Date('2030-12-27T17:00:00Z'),
        price: 24000,
      },
      {
        film: films[1]._id,
        hall: halls[0],
        startsAt: new Date('2030-12-28T20:00:00Z'),
        price: 26000,
      },
    ];

    const showings = [];

    for (const data of showingData) {
      const seats = [];

      for (let row = 1; row <= data.hall.rows; row++) {
        for (
          let seat = 1;
          seat <= data.hall.seatsPerRow;
          seat++
        ) {
          seats.push({
            row,
            seat,
            bookingId: null,
          });
        }
      }

      const showing = await showingModel
        .findOneAndUpdate(
          {
            film: data.film,
            hall: data.hall._id,
            startsAt: data.startsAt,
          },
          {
            $setOnInsert: {
              film: data.film,
              hall: data.hall._id,
              startsAt: data.startsAt,
              price: data.price,
              seats,
              bookings: [],
            },
          },
          {
            upsert: true,
            returnDocument: 'after',
            runValidators: true,
          },
        )
        .exec();

      showings.push(showing);
    }

    // Initial booking
    const showing = showings[3];

    const seat = showing.seats.find(
      (item) => item.row === 1 && item.seat === 1,
    );

    if (seat && seat.bookingId === null) {
      await bookingsService.create(
        showing._id.toString(),
        {
          seats: [{ row: 1, seat: 1 }],
        },
      );
    }

    console.log('Seed completed successfully');
    console.log('Films: 2');
    console.log('Halls: 2');
    console.log('Showings: 4');
    console.log('Initial booking ensured');
  } finally {
    await app.close();
  }
}

seed().catch((error: unknown) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});

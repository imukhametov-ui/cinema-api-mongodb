
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';

import { BookingsService } from './bookings.service';
import { Showing } from '../showings/schemas/showing.schema';

describe('BookingsService', () => {
  let service: BookingsService;

  beforeEach(async () => {
    const module: TestingModule =
      await Test.createTestingModule({
        providers: [
          BookingsService,
          {
            provide: getModelToken(Showing.name),
            useValue: {
              find: jest.fn(),
              findById: jest.fn(),
              updateOne: jest.fn(),
            },
          },
        ],
      }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

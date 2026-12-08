
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';

import { FilmsService } from './films.service';
import { Film } from './schemas/film.schema';
import { Showing } from '../showings/schemas/showing.schema';

describe('FilmsService', () => {
  let service: FilmsService;

  beforeEach(async () => {
    const module: TestingModule =
      await Test.createTestingModule({
        providers: [
          FilmsService,
          {
            provide: getModelToken(Film.name),
            useValue: {
              create: jest.fn(),
              find: jest.fn(),
              findById: jest.fn(),
              findByIdAndUpdate: jest.fn(),
              deleteOne: jest.fn(),
            },
          },
          {
            provide: getModelToken(Showing.name),
            useValue: {
              exists: jest.fn(),
            },
          },
        ],
      }).compile();

    service = module.get<FilmsService>(FilmsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

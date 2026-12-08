
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';

import { ShowingsService } from './showings.service';
import { Showing } from './schemas/showing.schema';
import { FilmsService } from '../films/films.service';
import { HallsService } from '../halls/halls.service';

describe('ShowingsService', () => {
  let service: ShowingsService;

  beforeEach(async () => {
    const module: TestingModule =
      await Test.createTestingModule({
        providers: [
          ShowingsService,
          {
            provide: getModelToken(Showing.name),
            useValue: {
              create: jest.fn(),
              find: jest.fn(),
              findById: jest.fn(),
              countDocuments: jest.fn(),
            },
          },
          {
            provide: FilmsService,
            useValue: {
              findOne: jest.fn(),
            },
          },
          {
            provide: HallsService,
            useValue: {
              findOne: jest.fn(),
            },
          },
        ],
      }).compile();

    service = module.get<ShowingsService>(ShowingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

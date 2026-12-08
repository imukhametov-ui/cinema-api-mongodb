
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';

import { HallsService } from './halls.service';
import { Hall } from './schemas/hall.schema';
import { Showing } from '../showings/schemas/showing.schema';

describe('HallsService', () => {
  let service: HallsService;

  beforeEach(async () => {
    const module: TestingModule =
      await Test.createTestingModule({
        providers: [
          HallsService,
          {
            provide: getModelToken(Hall.name),
            useValue: {
              create: jest.fn(),
              find: jest.fn(),
              findById: jest.fn(),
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

    service = module.get<HallsService>(HallsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});


import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';

import { ShowingsService } from './showings.service';
import { CreateShowingDto } from './dto/create-showing.dto';
import { ShowingResponseDto } from './dto/showing-response.dto';
import { ShowingDetailsResponseDto } from './dto/showing-details-response.dto';
import { PaginatedShowingsDto } from './dto/paginated-showings.dto';
import { ShowingSeatResponseDto } from './dto/showing-seat-response.dto';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@ApiTags('Showings')
@Controller('showings')
export class ShowingsController {
  constructor(
    private readonly showingsService: ShowingsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a showing' })
  @ApiCreatedResponse({ type: ShowingResponseDto })
  @ApiBadRequestResponse({
    description:
      'Invalid data, missing film or hall, or start time is not in the future',
  })
  create(
    @Body() dto: CreateShowingDto,
  ): Promise<ShowingResponseDto> {
    return this.showingsService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get showings with filtering and pagination',
  })
  @ApiQuery({
    name: 'filmId',
    required: false,
    description: 'Filter by film ObjectId',
    schema: {
      type: 'string',
      pattern: '^[a-fA-F0-9]{24}$',
    },
    example: '507f1f77bcf86cd799439011',
  })
  @ApiQuery({
    name: 'date',
    required: false,
    description: 'Showing date in UTC (YYYY-MM-DD)',
    example: '2030-12-25',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    schema: {
      type: 'integer',
      minimum: 1,
      default: 1,
    },
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    schema: {
      type: 'integer',
      minimum: 1,
      maximum: 100,
      default: 20,
    },
  })
  @ApiQuery({
    name: 'sort',
    required: false,
    schema: {
      type: 'string',
      enum: ['asc', 'desc'],
      default: 'asc',
    },
  })
  @ApiOkResponse({ type: PaginatedShowingsDto })
  @ApiBadRequestResponse({
    description: 'Invalid query parameters',
  })
  findAll(
    @Query('filmId') filmId?: string,
    @Query('date') date?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('sort') sort?: string,
  ): Promise<PaginatedShowingsDto> {
    return this.showingsService.findAll(
      filmId,
      date,
      page,
      limit,
      sort,
    );
  }

  @Get(':id/seats')
  @ApiOperation({
    summary: 'Get showing seats and booking status',
  })
  @ApiParam({
    name: 'id',
    description: 'Showing ObjectId',
    example: '507f1f77bcf86cd799439011',
    schema: {
      type: 'string',
      pattern: '^[a-fA-F0-9]{24}$',
    },
  })
  @ApiOkResponse({ type: [ShowingSeatResponseDto] })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId' })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  getSeats(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<ShowingSeatResponseDto[]> {
    return this.showingsService.getSeats(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get showing details' })
  @ApiParam({
    name: 'id',
    description: 'Showing ObjectId',
    example: '507f1f77bcf86cd799439011',
    schema: {
      type: 'string',
      pattern: '^[a-fA-F0-9]{24}$',
    },
  })
  @ApiOkResponse({ type: ShowingDetailsResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId' })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<ShowingDetailsResponseDto> {
    return this.showingsService.findOne(id);
  }
}

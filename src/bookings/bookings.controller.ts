
import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNoContentResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiConflictResponse,
} from '@nestjs/swagger';

import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingResponseDto } from './dto/booking-response.dto';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@ApiTags('Bookings')
@Controller()
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  @Post('showings/:id/bookings')
  @ApiOperation({
    summary: 'Book seats atomically for a showing',
  })
  @ApiParam({
    name: 'id',
    description: 'Showing ObjectId',
    schema: {
      type: 'string',
      pattern: '^[a-fA-F0-9]{24}$',
    },
    example: '507f1f77bcf86cd799439011',
  })
  @ApiCreatedResponse({ type: BookingResponseDto })
  @ApiBadRequestResponse({
    description: 'Invalid ObjectId or seat coordinates',
  })
  @ApiNotFoundResponse({
    description: 'Showing not found',
  })
  @ApiConflictResponse({
    description: 'One or more seats are already booked',
  })
  create(
    @Param('id', ParseObjectIdPipe) showingId: string,
    @Body() dto: CreateBookingDto,
  ): Promise<BookingResponseDto> {
    return this.bookingsService.create(showingId, dto);
  }

  @Get('showings/:id/bookings')
  @ApiOperation({
    summary: 'Get bookings for a showing',
  })
  @ApiParam({
    name: 'id',
    description: 'Showing ObjectId',
    schema: {
      type: 'string',
      pattern: '^[a-fA-F0-9]{24}$',
    },
    example: '507f1f77bcf86cd799439011',
  })
  @ApiOkResponse({ type: [BookingResponseDto] })
  @ApiBadRequestResponse({
    description: 'Invalid ObjectId',
  })
  @ApiNotFoundResponse({
    description: 'Showing not found',
  })
  findByShowing(
    @Param('id', ParseObjectIdPipe) showingId: string,
  ): Promise<BookingResponseDto[]> {
    return this.bookingsService.findByShowing(showingId);
  }

  @Get('bookings')
  @ApiOperation({ summary: 'Get all bookings' })
  @ApiOkResponse({ type: [BookingResponseDto] })
  findAll(): Promise<BookingResponseDto[]> {
    return this.bookingsService.findAll();
  }

  @Delete('bookings/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Cancel a booking atomically',
  })
  @ApiParam({
    name: 'id',
    description: 'Booking ObjectId',
    schema: {
      type: 'string',
      pattern: '^[a-fA-F0-9]{24}$',
    },
    example: '507f1f77bcf86cd799439012',
  })
  @ApiNoContentResponse({
    description: 'Booking cancelled',
  })
  @ApiBadRequestResponse({
    description: 'Invalid ObjectId',
  })
  @ApiNotFoundResponse({
    description: 'Booking not found',
  })
  async remove(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<void> {
    await this.bookingsService.remove(id);
  }
}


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

import { HallsService } from './halls.service';
import { CreateHallDto } from './dto/create-hall.dto';
import { HallResponseDto } from './dto/hall-response.dto';
import { HallDetailsResponseDto } from './dto/hall-details-response.dto';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@ApiTags('Halls')
@Controller('halls')
export class HallsController {
  constructor(
    private readonly hallsService: HallsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a hall' })
  @ApiCreatedResponse({ type: HallResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid hall data' })
  @ApiConflictResponse({
    description: 'Hall name already exists',
  })
  create(
    @Body() dto: CreateHallDto,
  ): Promise<HallResponseDto> {
    return this.hallsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all halls' })
  @ApiOkResponse({ type: [HallResponseDto] })
  findAll(): Promise<HallResponseDto[]> {
    return this.hallsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a hall with seats' })
  @ApiParam({
    name: 'id',
    description: 'MongoDB ObjectId',
    example: '507f1f77bcf86cd799439011',
    schema: {
      type: 'string',
      pattern: '^[a-fA-F0-9]{24}$',
    },
  })
  @ApiOkResponse({ type: HallDetailsResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId' })
  @ApiNotFoundResponse({ description: 'Hall not found' })
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<HallDetailsResponseDto> {
    return this.hallsService.findOneWithSeats(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a hall' })
  @ApiParam({
    name: 'id',
    description: 'MongoDB ObjectId',
    example: '507f1f77bcf86cd799439011',
    schema: {
      type: 'string',
      pattern: '^[a-fA-F0-9]{24}$',
    },
  })
  @ApiNoContentResponse({ description: 'Hall deleted' })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId' })
  @ApiNotFoundResponse({ description: 'Hall not found' })
  @ApiConflictResponse({
    description: 'Hall has existing showings',
  })
  async remove(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<void> {
    await this.hallsService.remove(id);
  }
}

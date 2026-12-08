
import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';

@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string, metadata: ArgumentMetadata): string {
    if (
      typeof value !== 'string' ||
      !/^[a-fA-F0-9]{24}$/.test(value)
    ) {
      throw new BadRequestException(
        `${metadata.data ?? 'id'} must be a valid MongoDB ObjectId (24 hexadecimal characters)`,
      );
    }

    return value;
  }
}

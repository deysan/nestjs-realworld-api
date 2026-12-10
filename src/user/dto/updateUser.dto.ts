import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { IsOmittable } from '../../pipes/isOmittable.decorator.js';
import { PASSWORD_MIN_LENGTH } from './createUser.dto.js';

// Every field is optional: the client sends only what it wants to change.
export class UpdateUserDto {
  // Required columns: may be left out, but null is rejected (422).
  @IsOmittable()
  @IsNotEmpty()
  @IsEmail()
  readonly email?: string;

  @IsOmittable()
  @IsString()
  @IsNotEmpty()
  readonly username?: string;

  @IsOmittable()
  @IsString()
  @IsNotEmpty()
  @MinLength(PASSWORD_MIN_LENGTH)
  readonly password?: string;

  // Nullable columns: null or "" clears them (the service stores null).
  @IsOptional()
  @IsString()
  readonly bio?: string | null;

  @IsOptional()
  @IsString()
  readonly image?: string | null;
}

/**
 * Request body of PUT /user: { "user": { ... } }. Only for the API docs: the controller reads
 * @Body('user'), and the validation runs on UpdateUserDto.
 */
export class UpdateUserBody {
  user: UpdateUserDto;
}

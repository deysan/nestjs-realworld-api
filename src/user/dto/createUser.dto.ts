import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

// NIST SP 800-63B: at least 8 characters, no rules about which characters.
// The RealWorld API tests check it on PUT /user.
export const PASSWORD_MIN_LENGTH = 8;

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  readonly username: string;

  @IsNotEmpty()
  @IsEmail()
  readonly email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(PASSWORD_MIN_LENGTH)
  readonly password: string;
}

/**
 * Request body of POST /users: { "user": { ... } }. Only for the API docs: the controller reads
 * @Body('user'), and the validation runs on CreateUserDto.
 */
export class CreateUserBody {
  user: CreateUserDto;
}

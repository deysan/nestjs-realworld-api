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

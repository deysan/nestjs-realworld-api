import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginUserDto {
  @IsNotEmpty()
  @IsEmail()
  readonly email: string;

  @IsString()
  @IsNotEmpty()
  readonly password: string;
}

/**
 * Request body of POST /users/login: { "user": { ... } }. Only for the API docs: the controller reads
 * @Body('user'), and the validation runs on LoginUserDto.
 */
export class LoginUserBody {
  user: LoginUserDto;
}

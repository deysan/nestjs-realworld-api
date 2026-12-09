import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

// Every field is optional: the client sends only what it wants to change.
export class UpdateUserDto {
  @IsOptional()
  @IsNotEmpty()
  @IsEmail()
  readonly email?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  readonly username?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  readonly password?: string;

  // An empty string clears bio or image.
  @IsOptional()
  @IsString()
  readonly bio?: string;

  @IsOptional()
  @IsString()
  readonly image?: string;
}

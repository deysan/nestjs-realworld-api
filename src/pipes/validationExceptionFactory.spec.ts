import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateUserDto } from '../user/dto/createUser.dto.js';
import { UpdateUserDto } from '../user/dto/updateUser.dto.js';
import { validationExceptionFactory } from './validationExceptionFactory.js';

async function errorsFor<T extends object>(
  dto: new () => T,
  body: object,
): Promise<unknown> {
  const validationErrors = await validate(plainToInstance(dto, body));
  const exception = validationExceptionFactory(validationErrors);
  return { status: exception.getStatus(), body: exception.getResponse() };
}

describe('validationExceptionFactory', () => {
  it('answers "can\'t be blank" for missing and empty fields', async () => {
    expect(await errorsFor(CreateUserDto, { username: '' })).toEqual({
      status: 422,
      body: {
        errors: {
          username: ["can't be blank"],
          email: ["can't be blank"],
          password: ["can't be blank"],
        },
      },
    });
  });

  it('answers "is invalid" for a malformed email', async () => {
    expect(
      await errorsFor(CreateUserDto, {
        username: 'jake',
        email: 'not-an-email',
        password: 'secret123',
      }),
    ).toEqual({ status: 422, body: { errors: { email: ['is invalid'] } } });
  });

  it('answers "is invalid" for a value of the wrong type', async () => {
    expect(await errorsFor(UpdateUserDto, { bio: 42 })).toEqual({
      status: 422,
      body: { errors: { bio: ['is invalid'] } },
    });
  });
});

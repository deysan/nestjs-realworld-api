import { UnprocessableEntityException } from '@nestjs/common';
import type { ValidationError } from 'class-validator';

export type ErrorsResponse = { errors: Record<string, string[]> };

/**
 * Turns class-validator errors into the RealWorld error body:
 * { "errors": { "email": ["must be an email"] } }, status 422.
 * Passed to ValidationPipe as exceptionFactory.
 */
export function validationExceptionFactory(
  validationErrors: ValidationError[],
): UnprocessableEntityException {
  const errors: Record<string, string[]> = {};
  collectErrors(validationErrors, '', errors);
  return new UnprocessableEntityException({ errors } satisfies ErrorsResponse);
}

function collectErrors(
  validationErrors: ValidationError[],
  parentPath: string,
  errors: Record<string, string[]>,
): void {
  for (const error of validationErrors) {
    const path = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;

    if (error.constraints) {
      // class-validator writes "email must be an email"; RealWorld shows the
      // field as the key, so the message drops the leading field name.
      errors[path] = Object.values(error.constraints).map((message) =>
        message.startsWith(`${error.property} `)
          ? message.slice(error.property.length + 1)
          : message,
      );
    }

    // Nested DTOs (@ValidateNested) report their errors as children.
    if (error.children?.length) {
      collectErrors(error.children, path, errors);
    }
  }
}

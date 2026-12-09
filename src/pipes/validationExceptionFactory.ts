import { UnprocessableEntityException } from '@nestjs/common';
import type { ValidationError } from 'class-validator';

export type ErrorsResponse = { errors: Record<string, string[]> };

/**
 * Turns class-validator errors into the RealWorld error body:
 * { "errors": { "email": ["is invalid"] } }, status 422.
 * Passed to ValidationPipe as exceptionFactory.
 * Spec: https://docs.realworld.show/specifications/backend/error-handling/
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
      errors[path] = [toRealWorldMessage(error.constraints)];
    }

    // Nested DTOs (@ValidateNested) report their errors as children.
    if (error.children?.length) {
      collectErrors(error.children, path, errors);
    }
  }
}

// Constraints that mean "the value is missing": undefined, null or "".
const BLANK_CONSTRAINTS = new Set(['isNotEmpty', 'isDefined']);

/**
 * The RealWorld API tests check exact messages, not class-validator's
 * ("should not be empty", "must be an email"):
 * - "can't be blank": a required field is missing, null or empty;
 * - "is invalid": the value has the wrong format or type.
 * A missing field also fails its type check (e.g. isString), so
 * "can't be blank" wins and the field gets one message.
 */
function toRealWorldMessage(constraints: Record<string, string>): string {
  const failed = Object.keys(constraints);
  return failed.some((name) => BLANK_CONSTRAINTS.has(name))
    ? "can't be blank"
    : 'is invalid';
}

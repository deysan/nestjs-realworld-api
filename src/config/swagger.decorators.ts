import { applyDecorators } from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiProperty,
  ApiSecurity,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { TOKEN_AUTH } from './swagger.js';

/** Every error body of the API: { "errors": { "field": ["message"] } }. */
export class ErrorsResponseDto {
  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'array', items: { type: 'string' } },
    example: { body: ["can't be blank"] },
  })
  errors: Record<string, string[]>;
}

/** The route needs a token: 401 without one. */
export const ApiAuth = () =>
  applyDecorators(
    ApiSecurity(TOKEN_AUTH),
    ApiUnauthorizedResponse({
      description: 'No token, or a bad or expired one',
      type: ErrorsResponseDto,
    }),
  );

/**
 * The token is optional: without it the route still answers, with it fields
 * like "following" and "favorited" are filled in for the current user.
 */
export const ApiOptionalAuth = () => ApiSecurity(TOKEN_AUTH);

export const ApiNotFound = (what: string) =>
  ApiNotFoundResponse({
    description: `No such ${what}`,
    type: ErrorsResponseDto,
  });

export const ApiForbidden = (description: string) =>
  ApiForbiddenResponse({ description, type: ErrorsResponseDto });

export const ApiValidationErrors = () =>
  ApiUnprocessableEntityResponse({
    description: 'Invalid fields: "can\'t be blank" or "is invalid"',
    type: ErrorsResponseDto,
  });

export const ApiConflict = (description: string) =>
  ApiConflictResponse({ description, type: ErrorsResponseDto });

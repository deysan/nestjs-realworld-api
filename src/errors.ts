import type { ErrorsResponse } from './pipes/validationExceptionFactory.js';

/**
 * One RealWorld error body: errorsBody('article', 'not found') ->
 * { "errors": { "article": ["not found"] } }.
 * Every error status uses this shape, not only 422; the official API tests
 * check it for 401, 403, 404 and 409 too.
 * Spec: https://docs.realworld.show/specifications/backend/error-handling/
 */
export function errorsBody(field: string, message: string): ErrorsResponse {
  return { errors: { [field]: [message] } };
}

import { ValidateIf } from 'class-validator';

/**
 * The field may be left out, but not sent as null.
 *
 * @IsOptional() skips the other checks for both undefined and null, so
 * { "email": null } would pass and wipe a NOT NULL column (or crash on save).
 * This one skips them only when the field is missing; null still goes
 * through @IsNotEmpty / @IsString and answers 422.
 */
export const IsOmittable = (): PropertyDecorator =>
  ValidateIf((_object: object, value: unknown) => value !== undefined);

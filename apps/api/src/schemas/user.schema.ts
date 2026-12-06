
import { z } from 'zod';

export const createUserProfileSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(2, 'Name must contain at least 2 characters.')
    .max(100, 'Name cannot exceed 100 characters.'),

  phone: z
    .string()
    .trim()
    .regex(
      /^(?:\+94|0)7[0-9]{8}$/,
      'Invalid Sri Lankan mobile number.'
    )
    .optional(),
});

export type CreateUserProfileInput = z.infer<
  typeof createUserProfileSchema
>;

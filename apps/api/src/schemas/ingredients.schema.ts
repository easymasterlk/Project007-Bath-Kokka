
import { z } from 'zod';

// Validate new ingredients
export const createIngredientSchema = z.object({

    ingredientName: z.string()
        .trim()
        .min(1)
        .max(150),

    ingredientCategory: z.string()
        .trim()
        .min(1)
        .max(100),

    baseUnit: z.enum(['g', 'ml', 'count'])

}).strict();


// Validate ingredient updates
export const updateIngredientSchema =
    createIngredientSchema
        .partial()
        .refine(
            (data) => Object.keys(data).length > 0,
            {
                message: 'At least one field is required'
            }
        );


// Validate ingredient ID
export const ingredientIdSchema = z.string()
    .trim()
    .min(1)
    .max(100);

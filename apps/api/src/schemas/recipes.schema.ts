
import { z } from 'zod';


// Validate recipe portion size
export const recipePortionSizeSchema = z.enum([
    'normal',
    'large',
    'xl'
]);


// Validate recipe measurement unit
export const recipeUnitSchema = z.enum([
    'g',
    'ml',
    'count'
]);


// Validate recipe ID
export const recipeIdSchema = z.string()
    .trim()
    .min(1)
    .max(100);


// Validate new recipe ingredients
export const createRecipeSchema = z.object({

    itemId: z.string()
        .trim()
        .min(1)
        .max(100),

    ingredientId: z.string()
        .trim()
        .min(1)
        .max(100),

    portionSize: recipePortionSizeSchema,

    quantity: z.number()
        .finite()
        .positive(),

    unit: recipeUnitSchema

}).strict();


// Validate recipe updates
export const updateRecipeSchema =
    createRecipeSchema
        .partial()
        .refine(
            (data) => Object.keys(data).length > 0,
            {
                message: 'At least one field is required'
            }
        );


// Validate recipe portion filter
export const recipePortionFilterSchema = z.object({

    portionSize: recipePortionSizeSchema.optional()

}).strict();


// Recipe input types
export type CreateRecipeInput =
    z.infer<typeof createRecipeSchema>;

export type UpdateRecipeInput =
    z.infer<typeof updateRecipeSchema>;

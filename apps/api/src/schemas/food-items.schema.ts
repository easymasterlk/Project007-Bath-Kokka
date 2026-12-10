import { z } from 'zod';

// Validate new food items
export const createFoodItemSchema = z.object({
    itemName: z.string()
            .trim()
            .min(1)
            .max(150),

    itemCategory: z.string()
            .trim()
            .min(1)
            .max(100),

    baseUnit: z.enum(['g', 'ml', 'count']),

    description: z.string()
            .trim()
            .min(1)
            .max(1000),

    isVegetarian: z.boolean()
    
}).strict();

// Validate food item updates
export const updateFoodItemSchema = createFoodItemSchema
                                                .partial()
                                                .refine((data) => Object.keys(data).length > 0,
                                                    {
                                                        message: 'At least one field is required'
                                                    }
    );

// Validate food item ID
export const foodItemIdSchema = z.string()
                                 .trim()
                                 .min(1)
                                 .max(100);

// Validate food item category filter
export const foodItemCategoryFilterSchema = z.object({
    categoryId: z.string()
        .trim()
        .min(1)
        .max(100)
        .optional()
}).strict();                                 
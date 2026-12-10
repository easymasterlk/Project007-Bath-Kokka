
import { Hono } from 'hono';
import type { MiddlewareHandler } from 'hono';
import type { AppEnv } from '../types/env';
import { createDb } from '../db';
import { getAllFoodItems, getFoodItemById, getFoodItemsByCategory, getFoodCategoryById, createFoodItem, updateFoodItem, deactivateFoodItem } from '../db/queries/food-bank';
import { foodItemIdSchema, foodItemCategoryFilterSchema, createFoodItemSchema, updateFoodItemSchema } from '../schemas/food-items.schema';
import { ok, fail } from '../utils/api-response';
import { getFoodRecipes } from './recipes.routes';

export function FoodItemRoutes(adminGuard: MiddlewareHandler<AppEnv>) {
    const foodItemRoutes = new Hono<AppEnv>();

    // Protect all food item routes
    foodItemRoutes.use('*', adminGuard);


    // GET - Get all food items or filter by category
    foodItemRoutes.get('/', async (context) => {

        const validation =foodItemCategoryFilterSchema.safeParse(context.req.query());
        if (!validation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid food item filter.'
                ), 400
            );
        }

        const db = createDb(context.env.DB);

        const { categoryId } = validation.data;

        // Filter food items by category
        if (categoryId) {

            const category = await getFoodCategoryById(db, categoryId);
            if (!category) {
                return context.json(
                    fail(
                        'CATEGORY_NOT_FOUND',
                        'Food category not found.'
                    ), 404
                );
            }

            const foodItems = await getFoodItemsByCategory(db, categoryId);
            return context.json(
                ok(
                    foodItems,
                    'Food items retrieved successfully'
                ), 200
            );
        }

        // Get all food items
        const foodItems = await getAllFoodItems(db);

        return context.json(
            ok(
                foodItems,
                'Food items retrieved successfully'
            ), 200
        );
    });


    // GET - Get food item by ID
    foodItemRoutes.get('/:id', async (context) => {

        const validation = foodItemIdSchema.safeParse(context.req.param('id'));

        if (!validation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid food item ID.'
                ), 400
            );
        }

        const db = createDb(context.env.DB);

        const foodItem = await getFoodItemById(db, validation.data);

        if (!foodItem) {
            return context.json(
                fail(
                    'FOOD_ITEM_NOT_FOUND',
                    'Food item not found.'
                ), 404
            );
        }

        return context.json(
            ok(
                foodItem,
                'Food item retrieved successfully'
            ), 200
        );
    });

    function isForeignKeyError(error: unknown): boolean {
        let current = error;

        while (current instanceof Error) {
            if (
                current.message.includes(
                    'FOREIGN KEY constraint failed'
                )
            ) {
                return true;
            }
            current = current.cause;
        }
        return false;
    }


// POST - Create a food item
    foodItemRoutes.post('/', async (context) => {

        // Read request body
        const body = await context.req.json()
            .catch(() => null);

        // Validate request body
        const validation = createFoodItemSchema.safeParse(body);

        if (!validation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid food item data.'
                ), 400
            );
        }

        // Initialize database
        const db = createDb(context.env.DB);

        // Check whether the category exists
        const category = await getFoodCategoryById(
            db,
            validation.data.itemCategory
        );

        if (!category) {
            return context.json(
                fail(
                    'CATEGORY_NOT_FOUND',
                    'Food category not found.'
                ), 404
            );
        }

        try {

            // Create food item
            const item = await createFoodItem(
                db,
                validation.data
            );

            if (!item) {
                throw new Error('Food item insertion failed.');
            }

            // Return successful response
            return context.json(
                ok(
                    item,
                    'Food item created successfully'
                ), 201
            );

        } catch (error) {

            if (isForeignKeyError(error)) {
                return context.json(
                    fail(
                        'CATEGORY_NOT_FOUND',
                        'Food category not found.'
                    ), 404
                );
            }

            // Forward unexpected errors
            throw error;
        }
    });



// PATCH - Update a food item
    foodItemRoutes.patch('/:id', async (context) => {

        // Validate food item ID
        const idValidation = foodItemIdSchema.safeParse(
            context.req.param('id')
        );

        if (!idValidation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid food item ID.'
                ), 400
            );
        }

        // Read request body
        const body = await context.req.json()
            .catch(() => null);

        // Validate update data
        const bodyValidation =
            updateFoodItemSchema.safeParse(body);

        if (!bodyValidation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid food item data.'
                ), 400
            );
        }

        // Initialize database
        const db = createDb(context.env.DB);

        // Check whether food item exists
        const existingItem = await getFoodItemById(
            db,
            idValidation.data
        );

        if (!existingItem) {
            return context.json(
                fail(
                    'FOOD_ITEM_NOT_FOUND',
                    'Food item not found.'
                ), 404
            );
        }

        // Validate category if it is being updated
        if (bodyValidation.data.itemCategory !== undefined) {

            const category = await getFoodCategoryById(
                db,
                bodyValidation.data.itemCategory
            );

            if (!category) {
                return context.json(
                    fail(
                        'CATEGORY_NOT_FOUND',
                        'Food category not found.'
                    ), 404
                );
            }
        }

        try {

            // Update food item
            const item = await updateFoodItem(
                db,
                idValidation.data,
                bodyValidation.data
            );

            if (!item) {
                return context.json(
                    fail(
                        'FOOD_ITEM_NOT_FOUND',
                        'Food item not found.'
                    ), 404
                );
            }

            // Return successful response
            return context.json(
                ok(
                    item,
                    'Food item updated successfully'
                ), 200
            );

        } catch (error) {

            if (isForeignKeyError(error)) {
                return context.json(
                    fail(
                        'CATEGORY_NOT_FOUND',
                        'Food category not found.'
                    ), 404
                );
            }

            // Forward unexpected errors
            throw error;
        }
    });



// PATCH - Deactivate a food item
    foodItemRoutes.patch('/:id/deactivate', async (context) => {

        // Validate food item ID
        const validation = foodItemIdSchema.safeParse(
            context.req.param('id')
        );

        if (!validation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid food item ID.'
                ), 400
            );
        }

        // Initialize database
        const db = createDb(context.env.DB);

        // Deactivate food item
        const item = await deactivateFoodItem(
            db,
            validation.data
        );

        // Check whether food item exists
        if (!item) {
            return context.json(
                fail(
                    'FOOD_ITEM_NOT_FOUND',
                    'Food item not found.'
                ), 404
            );
        }

        // Return successful response
        return context.json(
            ok(
                item,
                'Food item deactivated successfully'
            ), 200
        );
    });

    // Protect all food item routes
    foodItemRoutes.use('*', adminGuard);

    // GET - Get recipes for a food item
    foodItemRoutes.get('/:id/recipes', getFoodRecipes);


    return foodItemRoutes;
}

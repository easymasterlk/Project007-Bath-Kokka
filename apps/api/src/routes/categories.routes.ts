
import { Hono } from 'hono';
import type { MiddlewareHandler } from 'hono';
import type { AppEnv } from '../types/env';
import { createDb } from '../db';
import { getAllFoodCategories, createFoodCategory, getFoodCategoryById, updateFoodCategory } from '../db/queries/food-bank';
import { ok, fail  } from '../utils/api-response';
import { createCategorySchema, categoryIdSchema, updateCategorySchema } from '../schemas/categories.schema';


export function FoodCategoryRoutes(adminGuard: MiddlewareHandler<AppEnv>) {
    const foodCategoryRoutes = new Hono<AppEnv>();

    // Protect all category routes
    foodCategoryRoutes.use('*', adminGuard);

    // GET all food categories
    foodCategoryRoutes.get('/', async (context) => {

        const db = createDb(context.env.DB);

        const categories = await getAllFoodCategories(db);

        return context.json(
            ok(
                categories,
                'Food categories retrieved successfully'
            ), 200
        );
    });

    
    // POST - Create a food category
    foodCategoryRoutes.post('/', async (context) => {

        const body = await context.req.json().catch(() => null);

        const validation = createCategorySchema.safeParse(body);

        // Validate request body
        if (!validation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid category data.'
                ),400
            );
        }

        // Initialize database
        const db = createDb(context.env.DB);

        // Create category
        const category = await createFoodCategory(
            db,
            validation.data
        );

        // Check duplicate category
        if (!category) {
            return context.json(
                fail(
                    'CATEGORY_ALREADY_EXISTS',
                    'This food category already exists.'
                ),409
            );
        }

        // Return success response
        return context.json(
            ok(
                category,
                'Food category created successfully'
            ),201
        );
    });

    

    // GET - Get food category by ID
    foodCategoryRoutes.get('/:id', async (context) => {

        const id = context.req.param('id');

        const validation = categoryIdSchema.safeParse(id);

        if (!validation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid category ID.'
                ),400
            );
        }

        const db = createDb(context.env.DB);

        const category = await getFoodCategoryById(db, validation.data);

        if (!category) {
            return context.json(
                fail(
                    'CATEGORY_NOT_FOUND',
                    'Food category not found.'
                ),404
            );
        }

        return context.json(
            ok(
                category,
                'Food category retrieved successfully'
            ),200
        );
    });


    
// PATCH - Update a food category
foodCategoryRoutes.patch('/:id', async (context) => {

    const idValidation = categoryIdSchema.safeParse(
        context.req.param('id')
    );

    if (!idValidation.success) {
        return context.json(
            fail(
                'VALIDATION_ERROR',
                'Invalid category ID.'
            ),400
        );
    }

    const body = await context.req.json()
        .catch(() => null);

    const bodyValidation =
        updateCategorySchema.safeParse(body);

    if (!bodyValidation.success) {
        return context.json(
            fail(
                'VALIDATION_ERROR',
                'Invalid category data.'
            ),400
        );
    }

    const db = createDb(context.env.DB);

    try {
        const category = await updateFoodCategory(db, idValidation.data, bodyValidation.data);

        if (!category) {
            return context.json(
                fail(
                    'CATEGORY_NOT_FOUND',
                    'Food category not found.'
                ),404
            );
        }

        return context.json(
            ok(
                category,
                'Food category updated successfully'
            ),200
        );

    } catch (error) {

        if (isDuplicateCategoryError(error)) {
            return context.json(
                fail(
                    'CATEGORY_ALREADY_EXISTS',
                    'This food category already exists.'
                ),409
            );
        }

        // Forward other errors to centralized error handler
        throw error;
    }
});

function isDuplicateCategoryError(error: unknown): boolean {
        let current = error;

        while (current instanceof Error) {
            if (
                current.message.includes(
                    'UNIQUE constraint failed: food_category.category_name, food_category.category_type'
                )
            ) {
                return true;
            }
            current = current.cause;
        }
        return false;
    }



    return foodCategoryRoutes;
}


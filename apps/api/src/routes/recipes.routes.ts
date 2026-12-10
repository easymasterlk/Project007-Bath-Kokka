
import { Hono } from 'hono';
import type { 
    Context, 
    MiddlewareHandler 
} from 'hono';

import type { AppEnv } from '../types/env';
import { createDb } from '../db';
import type { Database } from '../db';

import {
    getAllRecipes,
    getRecipeById,
    getRecipeByFoodId,
    createRecipe,
    updateRecipe,
    deleteRecipe
} from '../db/queries/recipes';

import {
    getFoodItemById,
    getIngredientById
} from '../db/queries/food-bank';

import {
    recipeIdSchema,
    createRecipeSchema,
    updateRecipeSchema,
    recipePortionFilterSchema
} from '../schemas/recipes.schema';

import { ok, fail } from '../utils/api-response';
import { AppError } from '../utils/app-error';


export function RecipeRoutes(
    adminGuard: MiddlewareHandler<AppEnv>
) {

    const recipeRoutes = new Hono<AppEnv>();

    // Protect all recipe routes
    recipeRoutes.use('*', adminGuard);


    // GET - Get all recipes
    recipeRoutes.get('/', async (context) => {

        const db = createDb(context.env.DB);

        const recipes = await getAllRecipes(db);

        return context.json(
            ok(
                recipes,
                'Recipes retrieved successfully'
            ), 200
        );
    });


    // GET - Get recipe by ID
    recipeRoutes.get('/:id', async (context) => {

        const validation = recipeIdSchema.safeParse(
            context.req.param('id')
        );

        if (!validation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid recipe ID.'
                ), 400
            );
        }

        const db = createDb(context.env.DB);

        const recipe = await getRecipeById(
            db,
            validation.data
        );

        if (!recipe) {
            return context.json(
                fail(
                    'RECIPE_NOT_FOUND',
                    'Recipe not found.'
                ), 404
            );
        }

        return context.json(
            ok(
                recipe,
                'Recipe retrieved successfully'
            ), 200
        );
    });


    // POST - Create a recipe ingredient
    recipeRoutes.post('/', async (context) => {

        const body = await context.req.json()
            .catch(() => null);

        const validation =
            createRecipeSchema.safeParse(body);

        if (!validation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid recipe data.',
                    validation.error.issues.map(issue => ({
                        field: issue.path.join('.'),
                        message: issue.message
                    }))
                ), 400
            );
        }

        const db = createDb(context.env.DB);

        const data = validation.data;

        // Validate food and ingredient relationships
        await validateRecipeReferences(
            db,
            data.itemId,
            data.ingredientId,
            data.unit
        );

        const recipe = await createRecipe(
            db,
            data
        ).catch(handleRecipeWriteError);

        if (!recipe) {
            throw new Error(
                'Recipe insertion failed.'
            );
        }

        return context.json(
            ok(
                recipe,
                'Recipe created successfully'
            ), 201
        );
    });


    // PATCH - Update a recipe ingredient
    recipeRoutes.patch('/:id', async (context) => {

        const idValidation = recipeIdSchema.safeParse(
            context.req.param('id')
        );

        if (!idValidation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid recipe ID.'
                ), 400
            );
        }

        const body = await context.req.json()
            .catch(() => null);

        const bodyValidation =
            updateRecipeSchema.safeParse(body);

        if (!bodyValidation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid recipe data.',
                    bodyValidation.error.issues.map(issue => ({
                        field: issue.path.join('.'),
                        message: issue.message
                    }))
                ), 400
            );
        }

        const db = createDb(context.env.DB);

        const existingRecipe = await getRecipeById(
            db,
            idValidation.data
        );

        if (!existingRecipe) {
            return context.json(
                fail(
                    'RECIPE_NOT_FOUND',
                    'Recipe not found.'
                ), 404
            );
        }

        // Combine existing and updated values
        const mergedRecipe = {
            ...existingRecipe,
            ...bodyValidation.data
        };

        // Validate the resulting relationships
        await validateRecipeReferences(
            db,
            mergedRecipe.itemId,
            mergedRecipe.ingredientId,
            mergedRecipe.unit
        );

        const recipe = await updateRecipe(
            db,
            idValidation.data,
            bodyValidation.data
        ).catch(handleRecipeWriteError);

        if (!recipe) {
            return context.json(
                fail(
                    'RECIPE_NOT_FOUND',
                    'Recipe not found.'
                ), 404
            );
        }

        return context.json(
            ok(
                recipe,
                'Recipe updated successfully'
            ), 200
        );
    });


    // DELETE - Delete a recipe ingredient
    recipeRoutes.delete('/:id', async (context) => {

        const validation = recipeIdSchema.safeParse(
            context.req.param('id')
        );

        if (!validation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid recipe ID.'
                ), 400
            );
        }

        const db = createDb(context.env.DB);

        const recipe = await deleteRecipe(
            db,
            validation.data
        ).catch(handleRecipeWriteError);

        if (!recipe) {
            return context.json(
                fail(
                    'RECIPE_NOT_FOUND',
                    'Recipe not found.'
                ), 404
            );
        }

        return context.json(
            ok(
                recipe,
                'Recipe deleted successfully'
            ), 200
        );
    });


    return recipeRoutes;
}


// GET - Get recipes belonging to a food item
export async function getFoodRecipes(
    context: Context<AppEnv>
) {

    const idValidation = recipeIdSchema.safeParse(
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

    const filterValidation =
        recipePortionFilterSchema.safeParse(
            context.req.query()
        );

    if (!filterValidation.success) {
        return context.json(
            fail(
                'VALIDATION_ERROR',
                'Invalid recipe portion filter.'
            ), 400
        );
    }

    const db = createDb(context.env.DB);

    const foodItem = await getFoodItemById(
        db,
        idValidation.data
    );

    if (!foodItem) {
        return context.json(
            fail(
                'FOOD_ITEM_NOT_FOUND',
                'Food item not found.'
            ), 404
        );
    }

    const recipes = await getRecipeByFoodId(
        db,
        idValidation.data,
        filterValidation.data.portionSize
    );

    return context.json(
        ok(
            recipes,
            'Food recipes retrieved successfully'
        ), 200
    );
}


// Validate recipe relationships
async function validateRecipeReferences(
    db: Database,
    itemId: string,
    ingredientId: string,
    unit: string
) {

    const foodItem = await getFoodItemById(
        db,
        itemId
    );

    if (!foodItem) {
        throw new AppError(
            'FOOD_ITEM_NOT_FOUND',
            'Food item not found.',
            404
        );
    }

    const ingredient = await getIngredientById(
        db,
        ingredientId
    );

    if (!ingredient) {
        throw new AppError(
            'INGREDIENT_NOT_FOUND',
            'Ingredient not found.',
            404
        );
    }

    // Recipe unit must match ingredient base unit
    if (unit !== ingredient.baseUnit) {
        throw new AppError(
            'RECIPE_UNIT_MISMATCH',
            `Recipe unit must be ${ingredient.baseUnit}.`,
            400
        );
    }
}


// Handle database constraint errors
function handleRecipeWriteError(
    error: unknown
): never {

    let current = error;

    while (current instanceof Error) {

        const message = current.message;

        if (
            message.includes('UNIQUE constraint failed') &&
            (
                message.includes('recipe_ingredient_unique') ||
                (
                    message.includes('recipe_ingredient.item_id') &&
                    message.includes('recipe_ingredient.ingredient_id') &&
                    message.includes('recipe_ingredient.portion_size')
                )
            )
        ) {
            throw new AppError(
                'RECIPE_ALREADY_EXISTS',
                'This ingredient already exists for this food item and portion size.',
                409
            );
        }

        if (
            message.includes(
                'FOREIGN KEY constraint failed'
            )
        ) {
            throw new AppError(
                'RECIPE_REFERENCE_CONFLICT',
                'A recipe relationship is missing or still in use.',
                409
            );
        }

        current = current.cause;
    }

    throw error;
}

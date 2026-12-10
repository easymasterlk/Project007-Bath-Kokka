
import { Hono } from 'hono';
import type { MiddlewareHandler } from 'hono';
import type { AppEnv } from '../types/env';
import { createDb } from '../db';
import {
     getAllIngredients, 
     getIngredientById, 
     createIngredient, 
     updateIngredient, 
     ingredientHasRecipes, 
     deleteIngredient
} from '../db/queries/food-bank';

import { 
    ingredientIdSchema, 
    createIngredientSchema, 
    updateIngredientSchema 
} from '../schemas/ingredients.schema';

import { 
    ok, 
    fail 
} from '../utils/api-response';

import { AppError } from '../utils/app-error';


export function IngredientRoutes(
    adminGuard: MiddlewareHandler<AppEnv>
) {
    const ingredientRoutes = new Hono<AppEnv>();

    // Protect all ingredient routes
    ingredientRoutes.use('*', adminGuard);


    // GET - Get all ingredients
    ingredientRoutes.get('/', async (context) => {

        const db = createDb(context.env.DB);

        const ingredients = await getAllIngredients(db);

        return context.json(
            ok(
                ingredients,
                'Ingredients retrieved successfully'
            ), 200
        );
    });


    // GET - Get ingredient by ID
    ingredientRoutes.get('/:id', async (context) => {

        const validation = ingredientIdSchema.safeParse(
            context.req.param('id')
        );

        if (!validation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid ingredient ID.'
                ), 400
            );
        }

        const db = createDb(context.env.DB);

        const ingredient = await getIngredientById(
            db,
            validation.data
        );

        if (!ingredient) {
            return context.json(
                fail(
                    'INGREDIENT_NOT_FOUND',
                    'Ingredient not found.'
                ), 404
            );
        }

        return context.json(
            ok(
                ingredient,
                'Ingredient retrieved successfully'
            ), 200
        );
    });



    // POST - Create an ingredient
    ingredientRoutes.post('/', async (context) => {

        // Read request body
        const body = await context.req.json()
            .catch(() => null);

        // Validate ingredient data
        const bodyValidation = createIngredientSchema.safeParse(body);
        if (!bodyValidation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid ingredient data.',
                    bodyValidation.error.issues.map(issue => ({
                        field: issue.path.join('.'),
                        message: issue.message
                    }))

                ), 400
            );
        }

        // Initialize database
        const db = createDb(context.env.DB);

        // Create ingredient
        const item = await createIngredient(
            db,
            bodyValidation.data
        ).catch(handleIngredientWriteError);;

        if (!item) {
            throw new Error('Ingredient insertion failed.');
        }

        // Return successful response
        return context.json(
            ok(
                item,
                'Ingredient created successfully'
            ), 201
        );
    });


    // PATCH - Update an ingredient
    ingredientRoutes.patch('/:id', async (context) => {

        // Validate ingredient ID
        const idValidation = ingredientIdSchema.safeParse(
            context.req.param('id')
        );

        if (!idValidation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid ingredient ID.'
                ), 400
            );
        }

        // Read request body
        const body = await context.req.json()
            .catch(() => null);

        // Validate update data
        const bodyValidation =
            updateIngredientSchema.safeParse(body);

        if (!bodyValidation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid ingredient data.'
                ), 400
            );
        }

        // Initialize database
        const db = createDb(context.env.DB);

        // Check whether ingredient exists
        const existingIngredient = await getIngredientById(
            db,
            idValidation.data
        );

        if (!existingIngredient) {
            return context.json(
                fail(
                    'INGREDIENT_NOT_FOUND',
                    'Ingredient not found.'
                ), 404
            );
        }

        // Check whether base unit is being changed
        if (
            bodyValidation.data.baseUnit !== undefined &&
            bodyValidation.data.baseUnit !== existingIngredient.baseUnit
        ) {

            const hasRecipes = await ingredientHasRecipes(
                db,
                idValidation.data
            );

            if (hasRecipes) {
                return context.json(
                    fail(
                        'INGREDIENT_IN_USE',
                        'Cannot change the base unit of an ingredient used in recipes.'
                    ), 409
                );
            }
        }

        // Update ingredient
        const item = await updateIngredient(
            db,
            idValidation.data,
            bodyValidation.data
        ).catch(handleIngredientWriteError);;

        if (!item) {
            return context.json(
                fail(
                    'INGREDIENT_NOT_FOUND',
                    'Ingredient not found.'
                ), 404
            );
        }

        // Return successful response
        return context.json(
            ok(
                item,
                'Ingredient updated successfully'
            ), 200
        );
    });



    // DELETE - Delete an unused ingredient
    ingredientRoutes.delete('/:id', async (context) => {

        // Validate ingredient ID
        const validation = ingredientIdSchema.safeParse(
            context.req.param('id')
        );

        if (!validation.success) {
            return context.json(
                fail(
                    'VALIDATION_ERROR',
                    'Invalid ingredient ID.'
                ), 400
            );
        }

        const db = createDb(context.env.DB);
        const id = validation.data;

        // Check whether ingredient exists
        const existingIngredient =
            await getIngredientById(db, id);

        if (!existingIngredient) {
            return context.json(
                fail(
                    'INGREDIENT_NOT_FOUND',
                    'Ingredient not found.'
                ), 404
            );
        }

        // Check existing recipe relationships
        const hasRecipes = await ingredientHasRecipes(
            db,
            id
        );

        if (hasRecipes) {
            return context.json(
                fail(
                    'INGREDIENT_IN_USE',
                    'Cannot delete an ingredient used in recipes.'
                ), 409
            );
        }

        try {

            // Delete unused ingredient
            const deletedIngredient =
                await deleteIngredient(db, id);

            if (!deletedIngredient) {
                return context.json(
                    fail(
                        'INGREDIENT_NOT_FOUND',
                        'Ingredient not found.'
                    ), 404
                );
            }

            return context.json(
                ok(
                    deletedIngredient,
                    'Ingredient deleted successfully'
                ), 200
            );

        } catch (error) {

            if (isForeignKeyError(error)) {
                return context.json(
                    fail(
                        'INGREDIENT_IN_USE',
                        'Cannot delete a referenced ingredient.'
                    ), 409
                );
            }

            throw error;
        }
    });
    


    return ingredientRoutes;
}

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


function handleIngredientWriteError(error: unknown): never {

    let current = error;

    while (current instanceof Error) {

        if (
            current.message.includes('UNIQUE constraint failed') &&
            current.message.includes('ingredient_name_category_uq')
        ) {
            throw new AppError(
                'INGREDIENT_ALREADY_EXISTS',
                'This ingredient already exists in this category.',
                409
            );
        }

        current = current.cause;
    }

    throw error;
}

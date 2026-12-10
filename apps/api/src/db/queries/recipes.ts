import { eq, and } from 'drizzle-orm';
import type { Database } from '../index';
import {
    recipeIngredient,
    ingredient,
    foodItem
} from '../schema';

import type {
    CreateRecipeInput,
    UpdateRecipeInput
} from '../../schemas/recipes.schema';

// Get all recipe records
export async function getAllRecipes(db: Database) {
    const result = await db
        .select()
        .from(recipeIngredient);

    return result;
}

// Get recipe by ID
export async function getRecipeById(
    db: Database,
    id: string
) {
    const result = await db
        .select()
        .from(recipeIngredient)
        .where(eq(recipeIngredient.id, id))
        .limit(1);

    return result[0] ?? null;
}

// Get recipe ingredients for a food item
export async function getRecipeByFoodId(
    db: Database,
    foodId: string,
    portionSize?: string
) {
    const result = await db
        .select({
            recipeId: recipeIngredient.id,
            itemId: recipeIngredient.itemId,
            ingredientId: recipeIngredient.ingredientId,
            foodName: foodItem.itemName,
            ingredientName: ingredient.ingredientName,
            portionSize: recipeIngredient.portionSize,
            quantity: recipeIngredient.quantity,
            unit: recipeIngredient.unit
        })
        .from(recipeIngredient)
        .innerJoin(
            ingredient,
            eq(
                ingredient.id,
                recipeIngredient.ingredientId
            )
        )
        .innerJoin(
            foodItem,
            eq(
                recipeIngredient.itemId,
                foodItem.id
            )
        )
        .where(
            and(
                eq(recipeIngredient.itemId, foodId),
                portionSize === undefined
                    ? undefined
                    : eq(
                        recipeIngredient.portionSize,
                        portionSize
                    )
            )
        );

    return result;
}

// Get recipe for a specific portion size
export async function getRecipeByPortion(
    db: Database,
    foodId: string,
    portionSize: string
) {
    const result = await db
        .select({
            ingredientId: ingredient.id,
            ingredientName: ingredient.ingredientName,
            quantity: recipeIngredient.quantity,
            unit: recipeIngredient.unit
        })
        .from(recipeIngredient)
        .innerJoin(
            ingredient,
            eq(
                recipeIngredient.ingredientId,
                ingredient.id
            )
        )
        .where(
            and(
                eq(recipeIngredient.itemId, foodId),
                eq(recipeIngredient.portionSize, portionSize)
            )
        );
    return result;
}

// Create a recipe ingredient
export async function createRecipe(
    db: Database,
    data: CreateRecipeInput
) {
    const result = await db
        .insert(recipeIngredient)
        .values({
            id: crypto.randomUUID(),
            itemId: data.itemId,
            ingredientId: data.ingredientId,
            portionSize: data.portionSize,
            quantity: data.quantity,
            unit: data.unit
        })
        .returning();

    return result[0] ?? null;
}

// Update a recipe ingredient
export async function updateRecipe(
    db: Database,
    id: string,
    data: UpdateRecipeInput
) {
    const result = await db
        .update(recipeIngredient)
        .set(data)
        .where(eq(recipeIngredient.id, id))
        .returning();

    return result[0] ?? null;
}


// Delete a recipe ingredient
export async function deleteRecipe(
    db: Database,
    id: string
) {
    const result = await db
        .delete(recipeIngredient)
        .where(eq(recipeIngredient.id, id))
        .returning();

    return result[0] ?? null;
}
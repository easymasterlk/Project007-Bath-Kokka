import { eq, and } from 'drizzle-orm';
import type { Database } from '../index';
import { recipeIngredient,ingredient,foodItem } from '../schema';

// Get all recipe records
export async function getAllRecipes(db: Database) {
    const result = await db
                .select()
                .from(recipeIngredient);

    return result;
}

// Get recipe ingredients for a food item
export async function getRecipeByFoodId(db: Database, foodId: string) {
    const result = await db
                .select({
                    recipeId: recipeIngredient.id,
                    foodName: foodItem.itemName,
                    ingredientName: ingredient.ingredientName,
                    portionSize: recipeIngredient.portionSize,
                    quantity: recipeIngredient.quantity,
                    unit: recipeIngredient.unit
                })
                .from(recipeIngredient)
                .innerJoin(ingredient,eq(ingredient.id, recipeIngredient.ingredientId))
                .innerJoin(foodItem,eq(recipeIngredient.itemId, foodItem.id))
                .where(eq(recipeIngredient.itemId, foodId))

    return result;
}

// Get recipe for a specific portion size
export async function getRecipeByPortion(db: Database, foodId: string, portionSize: string){
    const result = await db
                .select({
                    ingredientId: ingredient.id,
                    ingredientName: ingredient.ingredientName,
                    quantity: recipeIngredient.quantity,
                    unit: recipeIngredient.unit
                })
                .from(recipeIngredient)
                .innerJoin(ingredient,eq(recipeIngredient.ingredientId, ingredient.id))
                .where(
                    and(
                        eq(recipeIngredient.itemId, foodId),
                        eq(recipeIngredient.portionSize,portionSize)
                    )
                );

    return result;                
}
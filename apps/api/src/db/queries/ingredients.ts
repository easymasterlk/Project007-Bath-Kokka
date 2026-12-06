import { eq } from 'drizzle-orm';
import type { Database } from '../index';
import { ingredient } from '../schema';


// Get all ingredients
export async function getAllIngredients(db:Database){
    const result = await db
                    .select()
                    .from(ingredient);

    return result;
}


// Get ingredient by ID
export async function getIngredientById(db:Database, id:string){
    const result = await db
                    .select()
                    .from(ingredient)
                    .where(eq(ingredient.id,id));

    return result;
}

// Get ingredients by category
export async function getIngredientsByCategory(db:Database, category:string){
    const result = await db
                    .select()
                    .from(ingredient)
                    .where(eq(ingredient.ingredientCategory,category));

    return result;
}
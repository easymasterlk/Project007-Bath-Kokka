import { eq } from 'drizzle-orm';
import type { Database } from '../index';
import { foodCategory, foodItem } from '../schema';

// Get all food categories
export async function getAllFoodCategories(db: Database) {
    return await db.select().from(foodCategory);
}

// Get all food items
export async function getAllFoodItems(db: Database) {
    return await db.select().from(foodItem);
}

// Get a food item by ID
export async function getFoodItemById(db: Database, id: string) {
    const result = await db.select()
                .from(foodItem)
                .where(eq(foodItem.id, id));
    return result[0] ?? null;
}

// Get food items by category
export async function getFoodItemsByCategory(db:Database, categoryId:string){
    const result = await db
                    .select()
                    .from(foodItem)
                    .where(eq(foodItem.itemCategory, categoryId));

    return result;
}

// Get food items with category information
export async function getFoodsWithCategories(db: Database) {
    const result = await db
                .select({
                    id: foodItem.id,
                    itemName: foodItem.itemName,
                    baseUnit: foodItem.baseUnit,
                    categoryName: foodCategory.categoryName,
                    categoryType: foodCategory.category_type
                })
                .from(foodItem)
                .innerJoin(foodCategory, eq(foodItem.itemCategory, foodCategory.id));

    return result;
}
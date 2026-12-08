import { eq } from 'drizzle-orm';
import type { Database } from '../index';
import { foodCategory, foodItem } from '../schema';

// Get all food categories
export async function getAllFoodCategories(db: Database) {
    return await db
            .select()
            .from(foodCategory);
}

// Get a food category by ID
export async function getFoodCategoryById(db: Database, id:string){
    const result = await db
                    .select()
                    .from(foodCategory)
                    .where(eq(foodCategory.id, id))
                    .limit(1);

    return result[0] ?? null;
}

// Create a food category

// Create a food category
export async function createFoodCategory(db: Database,data: Pick<
                                                                typeof foodCategory.$inferInsert,
                                                                'categoryName' | 'categoryType'
                                                            >){
    const result = await db
        .insert(foodCategory)
        .values({
            id: crypto.randomUUID(),
            categoryName: data.categoryName,
            categoryType: data.categoryType
        })
        .onConflictDoNothing({
            target: [
                foodCategory.categoryName,
                foodCategory.categoryType
            ]
        })
        .returning();

    return result[0] ?? null;
}


// Update a food category
export async function updateFoodCategory(db:Database, id:string, data:Partial<Pick <typeof foodCategory.$inferInsert,'categoryName'|'categoryType'> >){
    const result = await db
                    .update(foodCategory)
                    .set(data)
                    .where(eq(foodCategory.id,id))
                    .returning();

    return result[0] ?? null;  
}

// Check whether a category has food items
export async function categoryHasFoodItems(db:Database, categoryId:string){
    const result = await db
                    .select()
                    .from(foodItem)
                    .where(eq(foodItem.itemCategory, categoryId))
                    .limit(1)

    return result.length > 0;
}



// Get all food items
export async function getAllFoodItems(db: Database) {
    return await db
            .select()
            .from(foodItem);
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
                        categoryType: foodCategory.categoryType
                    })
                    .from(foodItem)
                    .innerJoin(foodCategory, eq(foodItem.itemCategory, foodCategory.id));

    return result;
}
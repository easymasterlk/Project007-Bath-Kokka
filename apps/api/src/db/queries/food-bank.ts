import { eq } from 'drizzle-orm';
import type { Database } from '../index';
import { foodCategory, foodItem } from '../schema';



/////////////////////////////////// Food Category ///////////////////////////////////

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
export async function createFoodCategory(db: Database,
                                         data: Pick<
                                                    typeof foodCategory.$inferInsert,
                                                    'categoryName' | 'categoryType'
                                                >
                                        ){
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

/////////////////////////////////// Food Item ///////////////////////////////////

type CreateFoodItemInput = {
    itemName: string;
    itemCategory: string;
    baseUnit: string;
    description: string;
    isVegetarian: boolean;
};

type UpdateFoodItemInput = Partial<CreateFoodItemInput>;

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

// Create a food item
export async function createFoodItem(db:Database, data:CreateFoodItemInput){
    const result = await db 
                        .insert(foodItem)
                        .values({
                            id: crypto.randomUUID(),
                            itemName: data.itemName,
                            itemCategory: data.itemCategory,
                            baseUnit: data.baseUnit,
                            description: data.description,
                            isVegetarian: data.isVegetarian,
                            isActive: true
                        })
                        .returning()
                    
    return result[0] ?? null;
}

// Update a food item
export async function updateFoodItem(db:Database, id:string, data:UpdateFoodItemInput){
    const result = await db
                    .update(foodItem)
                    .set(data)
                    .where(eq(foodItem.id, id))
                    .returning();
    
    return result[0] ?? null;
}

// Deactivate a food item
export async function deactivateFoodItem(db:Database, id:string){
    const result = await db
                    .update(foodItem)
                    .set({
                        isActive: false
                    })
                    .where(eq(foodItem.id, id))
                    .returning();

    return result[0] ?? null;                
}


// Get food items with category information
export async function getFoodsWithCategories(db: Database) {
    const result = await db
                    .select({
                        id: foodItem.id,
                        itemName: foodItem.itemName,
                        itemCategory: foodItem.itemCategory,
                        baseUnit: foodItem.baseUnit,
                        description: foodItem.description,
                        isVegetarian: foodItem.isVegetarian,
                        isActive: foodItem.isActive,
                        categoryName: foodCategory.categoryName,
                        categoryType: foodCategory.categoryType
                    })
                    .from(foodItem)
                    .innerJoin(foodCategory, eq(foodItem.itemCategory, foodCategory.id));

    return result;
}
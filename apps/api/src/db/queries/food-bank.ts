import { eq, and, isNotNull, sql  } from 'drizzle-orm';
import type { Database } from '../index';
import { foodCategory, foodItem, ingredient, recipeIngredient } from '../schema';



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

// Get food items eligible for new daily menus
export async function getAvailableFoodItems(db: Database) {
    return await db
        .select()
        .from(foodItem)
        .where(
            and(
                eq(foodItem.isActive, true),
                isNotNull(foodItem.isVegetarian),
                sql`length(trim(${foodItem.description})) > 0`
            )
        );
}

// Add an eligible food item to a daily menu
export async function addAvailableFoodItemToMenu(
    db: Database,
    menuId: string,
    itemId: string
) {
    const result = await db.run(sql`
        INSERT INTO daily_menu_item (menu_id, item_id)
        SELECT ${menuId}, id
        FROM food_item
        WHERE id = ${itemId}
          AND is_active = 1
          AND is_vegetarian IS NOT NULL
          AND length(trim(description)) > 0
    `);

    return result.meta.changes > 0;
}

/////////////////////////////////// Ingredient ///////////////////////////////////

type CreateIngredientInput = {
    ingredientName: string;
    ingredientCategory: string;
    baseUnit: 'g' | 'ml' | 'count';
};

type UpdateIngredientInput = Partial<CreateIngredientInput>;

// Get all ingredients
export async function getAllIngredients(db: Database) {
    return await db
        .select()
        .from(ingredient);
}

// Get ingredient by ID
export async function getIngredientById(
    db: Database,
    id: string
) {
    const result = await db
        .select()
        .from(ingredient)
        .where(eq(ingredient.id, id))
        .limit(1);

    return result[0] ?? null;
}

// Create an ingredient
export async function createIngredient(
    db: Database,
    data: CreateIngredientInput
) {
    const result = await db
        .insert(ingredient)
        .values({
            id: crypto.randomUUID(),
            ingredientName: data.ingredientName,
            ingredientCategory: data.ingredientCategory,
            baseUnit: data.baseUnit
        })
        .returning();

    return result[0] ?? null;
}

// Update an ingredient
export async function updateIngredient(
    db: Database,
    id: string,
    data: UpdateIngredientInput
) {
    const result = await db
        .update(ingredient)
        .set(data)
        .where(eq(ingredient.id, id))
        .returning();

    return result[0] ?? null;
}

// Check whether an ingredient is used in recipes
export async function ingredientHasRecipes(
    db: Database,
    ingredientId: string
) {
    const result = await db
        .select({
            id: recipeIngredient.id
        })
        .from(recipeIngredient)
        .where(
            eq(recipeIngredient.ingredientId, ingredientId)
        )
        .limit(1);

    return result.length > 0;
}

// Delete an ingredient
export async function deleteIngredient(
    db: Database,
    id: string
) {
    const result = await db
        .delete(ingredient)
        .where(eq(ingredient.id, id))
        .returning();

    return result[0] ?? null;
}
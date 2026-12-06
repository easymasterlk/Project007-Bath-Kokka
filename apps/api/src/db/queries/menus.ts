import { eq, and } from 'drizzle-orm';
import type { Database } from '../index';
import { dailyMenu, dailyMenuItem, foodItem, foodCategory} from '../schema';


// Get all daily menus
export async function getAllDailyMenus(db: Database) {
    return await db.select().from(dailyMenu);
};

// Get menu by ID
export async function getMenuById(db: Database, menuId: string) {
    const result = await db
                    .select()
                    .from(dailyMenu)
                    .where(eq(dailyMenu.id, menuId))
                    .limit(1);

    return result[0] ?? null;
};

// Get menu by date and meal category
export async function getDailyMenu(db: Database, date: string, meal: string){
    const result = await db
                    .select()
                    .from(dailyMenu)
                    .where(
                        and(
                            eq(dailyMenu.menuDate, date),
                            eq(dailyMenu.meal_category, meal)
                        )
                    )
                    .limit(1);

    return result[0] ?? null;
};

// Get all food items belonging to a menu
export async function getDailyMenuItems(db: Database, menuId: string){
    const result = await db
                    .select({
                        itemId: foodItem.id,
                        itemName: foodItem.itemName,
                        categoryName: foodCategory.categoryName,
                        baseUnit: foodItem.baseUnit
                    })
                    .from(dailyMenuItem)
                    .innerJoin(foodItem, eq(dailyMenuItem.itemId, foodItem.id))
                    .innerJoin(foodCategory, eq(foodItem.itemCategory, foodCategory.id))
                    .where(eq(dailyMenuItem.menuId, menuId));

    return result;
};

// Get a published and open menu
export async function getPublishedMenu (db: Database, date: string, meal: string){
    const result = await db
                    .select()
                    .from(dailyMenu)
                    .where(
                        and(
                            eq(dailyMenu.menuDate, date),
                            eq(dailyMenu.meal_category, meal),
                            eq(dailyMenu.menu_status, 'published'),
                            eq(dailyMenu.service_status, 'open')
                        )
                    )
                    .limit(1);

    return result[0] ?? null;
};

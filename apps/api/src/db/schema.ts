/**
 * Bath Kokka #007 — proposed D1/Drizzle schema, review before migration.
 * Install drizzle-orm (stable 0.45.x API). Place at apps/api/src/db/schema.ts.
 * Money: integer LKR cents. Timestamps: UTC ISO strings from the API.
 * Dates: YYYY-MM-DD in Asia/Colombo. Quantity in documented base units.
 * Firebase manages passwords. Only backend may assign roles or verify payments.
 * Status values and feature policies must be finalized with client; not enforced
 * by TypeScript unions alone. API must validate all inputs and transitions.
 */
import { sqliteTable, text, integer, real, primaryKey, uniqueIndex, index } from 'drizzle-orm/sqlite-core';

const id = () => text('id').primaryKey().notNull(); // API generates UUID
const created = () => text('created_at').notNull();
const updated = () => text('updated_at').notNull();
const active = () => integer('is_active', { mode: 'boolean' }).notNull().default(true);

// Access control and customer identity
export const roles = sqliteTable('roles', {
  id: id(), code: text('code').notNull().unique(), name: text('name').notNull(),
});



export const permissions = sqliteTable('permissions', {
  id: id(), code: text('code').notNull().unique(), description: text('description'),
});
export const rolePermissions = sqliteTable('role_permissions', {
  roleId: text('role_id').notNull().references(() => roles.id),
  permissionId: text('permission_id').notNull().references(() => permissions.id),
}, t => [primaryKey({ columns: [t.roleId, t.permissionId] })]);


export const users = sqliteTable('users', {
  id: id(), firebaseUid: text('firebase_uid').notNull().unique(),
  name: text('name').notNull(), email: text('email').notNull().unique(), phone: text('phone'),
  roleId: text('role_id').notNull().references(() => roles.id),
  accountStatus: text('account_status').notNull().default('active'),
  createdAt: created(), updatedAt: updated(),
});


export const universities = sqliteTable('universities', {
  id: id(), name: text('name').notNull().unique(), isActive: active(),
  createdAt: created(), updatedAt: updated(),
});
export const pickupPoints = sqliteTable('pickup_points', {
  id: id(), universityId: text('university_id').notNull().references(() => universities.id),
  name: text('name').notNull(), address: text('address'), isActive: active(),
  createdAt: created(), updatedAt: updated(),
}, t => [uniqueIndex('pickup_name_uq').on(t.universityId, t.name)]);
export const customers = sqliteTable('customers', {
  id: id(), userId: text('user_id').notNull().unique().references(() => users.id),
  universityId: text('university_id').references(() => universities.id), registeredAt: text('registered_at').notNull(),
});
export const qrTokens = sqliteTable('qr_tokens', {
  id: id(), customerId: text('customer_id').notNull().references(() => customers.id),
  tokenHash: text('token_hash').notNull().unique(), status: text('status').notNull(),
  createdAt: created(), invalidatedAt: text('invalidated_at'),
  issuedBy: text('issued_by').references(() => users.id),
}, t => [index('qr_customer_idx').on(t.customerId, t.status)]);
// API must ensure exactly one active token and provide a secure way to display it again
// (e.g. encrypted token storage or server-side signed reference). Never expose hashes.
export const staffPickupAssignments = sqliteTable('staff_pickup_assignments', {
  staffId: text('staff_id').notNull().references(() => users.id),
  pickupPointId: text('pickup_point_id').notNull().references(() => pickupPoints.id),
  assignedAt: text('assigned_at').notNull(),
}, t => [primaryKey({ columns: [t.staffId, t.pickupPointId] })]);

export const foodCategory = sqliteTable('food_category', {
    id: id(),
    categoryName: text('category_name').notNull(),
    category_type: text('category_type').notNull()
});

export const foodItem = sqliteTable('food_item', {
    id: id(),
    itemName: text('item_name').notNull(),
    itemCategory: text('item_category').notNull().references(() => foodCategory.id),
    baseUnit: text('base_unit').notNull()
});

export const ingredient = sqliteTable('ingredient', {
    id: id(),
    ingredientName: text('ingredient_name').notNull(),
    ingredientCategory: text('ingredient_category').notNull(),
    baseUnit: text('base_unit').notNull()
});

export const dailyMenu = sqliteTable('daily_menu', {
    id: id(),
    menuDate: text('menu_date').notNull(),
    meal_category: text('meal_category').notNull(),
    menu_status: text('menu_status').notNull(),
    service_status: text('service_status').notNull()
});


export const recipeIngredient = sqliteTable('recipe_ingredient', {
    id: id(),
    itemId: text('item_id').notNull().references(() => foodItem.id),
    ingredientId: text('ingredient_id').notNull().references(() => ingredient.id),
    portionSize: text('portion_size').notNull(),
    quantity: real('quantity').notNull(),
    unit: text('unit').notNull()
});

export const dailyMenuItem = sqliteTable('daily_menu_item', {
    itemId: text('item_id').notNull().references(() => foodItem.id),
    menuId: text('menu_id').notNull().references(() => dailyMenu.id)
});
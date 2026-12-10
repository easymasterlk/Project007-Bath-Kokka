
import { z } from "zod";

export const createCategorySchema = z
                                    .object({
                                        categoryName: z.string().trim().min(1).max(100),
                                        categoryType: z.string().trim().min(1).max(50),
                                    })
                                    .strict();

export const updateCategorySchema = createCategorySchema
                                                .partial()
                                                .refine((data) => Object.keys(data).length > 0,
                                                    { message: "At least one field is required" }
                                                );

export const categoryIdSchema = z
                                .string()
                                .trim()
                                .min(1)
                                .max(100);
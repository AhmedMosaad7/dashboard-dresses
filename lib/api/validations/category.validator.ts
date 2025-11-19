import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().min(1, "Category name is required").trim(),
  description: z.string().trim().optional(),
});

export const updateCategorySchema = z.object({
  name: z.string().min(1, "Category name cannot be empty").trim().optional(),
  description: z.string().trim().optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;











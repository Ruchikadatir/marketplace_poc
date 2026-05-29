import { z } from 'zod';

export const CreateListingSchema = z.object({
  title: z.string().min(1, 'Title is required').max(20, 'Title cannot exceed 20 characters'),
  caption: z.string().min(1, 'Caption is required'),
  size: z.string().min(1, 'Size is required'),
  category: z.string().min(1, 'Category is required'),
  askingPrice: z.number().positive('Price must be greater than zero'),
  currency: z.string().default('NOK'),
  primaryImage: z.string().url('Primary image must be a valid URL'),
});

export const UpdateListingSchema = z.object({
  sold: z.boolean().optional(),
});

export type CreateListingDto = z.infer<typeof CreateListingSchema>;
export type UpdateListingDto = z.infer<typeof UpdateListingSchema>;
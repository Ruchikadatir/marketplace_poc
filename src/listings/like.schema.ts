import { Schema } from 'mongoose';

export const LikeSchema = new Schema({
  listingId: { type: Schema.Types.ObjectId, ref: 'Listing', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

// Strict compound constraints ensuring clean item processing at the DB layer
LikeSchema.index({ listingId: 1, userId: 1 }, { unique: true });
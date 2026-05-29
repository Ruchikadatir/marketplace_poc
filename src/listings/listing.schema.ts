import { Schema } from 'mongoose';

const EmbeddedOwnerSchema = new Schema({
  id: { type: String, required: true },
  username: { type: String, required: true },
  name: { type: String, required: true },
  picture: { type: String, required: true }
}, { _id: false });

export const ListingSchema = new Schema({
  title: { type: String, required: true, maxlength: 20 },
  caption: { type: String, required: true },
  size: { type: String, required: true },
  category: { type: String, required: true },
  askingPrice: { type: Number, required: true },
  currency: { type: String, required: true, default: 'NOK' },
  likeCount: { type: Number, required: true, default: 0 },
  sold: { type: Boolean, required: true, default: false },
  primaryImage: { type: String, required: true },
  owner: { type: EmbeddedOwnerSchema, required: true }
}, { 
  timestamps: { createdAt: true, updatedAt: false },
  toJSON: {
    transform: (doc, ret: any) => {
      ret.id = ret._id.toString(); 
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

// Full-text text parsing configurations
ListingSchema.index({ title: 'text', caption: 'text' });
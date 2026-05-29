import { Schema } from 'mongoose';

export const CategorySchema = new Schema({
  title: { type: String, required: true, unique: true },
  icon: { type: String, required: true },
}, {
  toJSON: {
    transform: (doc, ret: any) => {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});
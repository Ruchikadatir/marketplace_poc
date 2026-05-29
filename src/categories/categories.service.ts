import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class CategoriesService {
  constructor(@InjectModel('Category') private catModel: Model<any>) {}

  async findAll() {
    return this.catModel.find().exec();
  }
}
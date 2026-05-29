import { Module, OnModuleInit } from '@nestjs/common';
import { MongooseModule, InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CategorySchema } from './category.schema';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: 'Category', schema: CategorySchema }])],
  controllers: [CategoriesController],
  providers: [CategoriesService],
})
export class CategoriesModule implements OnModuleInit {
  constructor(@InjectModel('Category') private readonly catModel: Model<any>) {}

  async onModuleInit() {
    const count = await this.catModel.countDocuments();
    if (count === 0) {
      await this.catModel.insertMany([
        { title: 'Vintage Clothing', icon: 'tshirt-icon' },
        { title: 'Retro Electronics', icon: 'plug-icon' },
        { title: 'Nordic Furniture', icon: 'chair-icon' },
      ]);
      console.log(' Successfully pre-seeded structural marketplace categories.');
    }
  }
}
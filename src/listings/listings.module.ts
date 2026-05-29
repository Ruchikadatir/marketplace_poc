import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ListingSchema } from './listing.schema';
import { LikeSchema } from './like.schema';
import { ListingsController } from './listings.controller';
import { ListingsService } from './listings.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Listing', schema: ListingSchema },
      { name: 'Like', schema: LikeSchema }
    ])
  ],
  controllers: [ListingsController],
  providers: [ListingsService],
})
export class ListingsModule {}
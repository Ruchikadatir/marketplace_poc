import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class ListingsService {
  constructor(
    @InjectModel('Listing') private listingModel: Model<any>,
    @InjectModel('Like') private likeModel: Model<any>
  ) {}

  async create(dto: any, user: any) {
    return this.listingModel.create({
      ...dto,
      owner: { id: user.id, username: user.username, name: user.name, picture: user.picture }
    });
  }

  async update(id: string, dto: any, userId: string) {
    const listing = await this.listingModel.findById(id);
    if (!listing) throw new NotFoundException('Target product not found');
    if (listing.owner.id !== userId) throw new ForbiddenException('You do not own this listing');

    if (dto.sold !== undefined) listing.sold = dto.sold;
    await listing.save();
    return listing;
  }

  // Executes an aggregation pipeline to dynamically resolve the `liked` flag per caller profile
  async getFeed(category: string, skip: number, limit: number, userId: string | null) {
    const match: any = {};
    if (category) match.category = category;

    const pipeline: any[] = [
      { $match: match },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit }
    ];

    this.injectLikeResolutionToPipeline(pipeline, userId);

    return this.listingModel.aggregate(pipeline);
  }

  async search(query: string, userId: string | null) {
    const pipeline: any[] = [
      { $match: { $text: { $search: query } } },
      { $sort: { score: { $meta: 'textScore' } } }
    ];

    this.injectLikeResolutionToPipeline(pipeline, userId);

    return this.listingModel.aggregate(pipeline);
  }

  async findOne(id: string, userId: string | null) {
    const pipeline: any[] = [
      { $match: { _id: new Types.ObjectId(id) } }
    ];

    this.injectLikeResolutionToPipeline(pipeline, userId);
    const results = await this.listingModel.aggregate(pipeline);
    
    if (!results.length) throw new NotFoundException('Product could not be located');
    return results[0];
  }

  // High-Concurrency Toggling using atomic operations ($inc)
  async toggleLike(listingId: string, userId: string) {
    const lId = new Types.ObjectId(listingId);
    const uId = new Types.ObjectId(userId);

    const existingLike = await this.likeModel.findOne({ listingId: lId, userId: uId });

    if (existingLike) {
      await this.likeModel.deleteOne({ _id: existingLike._id });
      await this.listingModel.updateOne({ _id: lId }, { $inc: { likeCount: -1 } });
      return { liked: false };
    } else {
      try {
        await this.likeModel.create({ listingId: lId, userId: uId });
        await this.listingModel.updateOne({ _id: lId }, { $inc: { likeCount: 1 } });
        return { liked: true };
      } catch (err) {
        // Fallback for overlapping requests handled by unique indexing constraints
        return { liked: true };
      }
    }
  }

  private injectLikeResolutionToPipeline(pipeline: any[], userId: string | null) {
    if (!userId) {
      pipeline.push({
        $addFields: { id: { $toString: '$_id' }, liked: false }
      });
      pipeline.push({ $project: { _id: 0, __v: 0 } });
      return;
    }

    pipeline.push({
      $lookup: {
        from: 'likes',
        let: { listingId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$listingId', '$$listingId'] },
                  { $eq: ['$userId', new Types.ObjectId(userId)] }
                ]
              }
            }
          }
        ],
        as: 'userLikes'
      }
    });

    pipeline.push({
      $addFields: {
        id: { $toString: '$_id' },
        liked: { $gt: [{ $size: '$userLikes' }, 0] }
      }
    });

    pipeline.push({ $project: { _id: 0, __v: 0, userLikes: 0 } });
  }

  getUserIdFromOptionalToken(authHeader: string): string | null {
    try {
      const token = authHeader.split(' ')[1];
      const decoded: any = jwt.verify(token, process.env.JWT_SECRET);
      return decoded.id;
    } catch {
      return null;
    }
  }
}   
import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Query,
  Param,
  UseGuards,
  Request,
  BadRequestException,
} from "@nestjs/common";
import { ListingsService } from "./listings.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import {
  CreateListingSchema,
  CreateListingDto,
  UpdateListingSchema,
  UpdateListingDto,
} from "./dto/listings.dto";

@Controller("listings")
export class ListingsController {
  constructor(private readonly listingsService: ListingsService) {}

  @Get()
  async getFeed(
    @Query("category") category?: string,
    @Query("skip") skip?: string,
    @Query("limit") limit?: string,
    @Request() req?: any,
  ) {
    const userId = req?.headers?.authorization
      ? this.listingsService.getUserIdFromOptionalToken(
          req.headers.authorization,
        )
      : null;

    return this.listingsService.getFeed(
      category,
      parseInt(skip || "0"),
      parseInt(limit || "20"),
      userId,
    );
  }

  @Get("search")
  async search(@Query("q") q: string, @Request() req?: any) {
    const userId = req?.headers?.authorization
      ? this.listingsService.getUserIdFromOptionalToken(
          req.headers.authorization,
        )
      : null;
    return this.listingsService.search(q, userId);
  }

  @Get(":id")
  async getOne(@Param("id") id: string, @Request() req?: any) {
    const userId = req?.headers?.authorization
      ? this.listingsService.getUserIdFromOptionalToken(
          req.headers.authorization,
        )
      : null;
    return this.listingsService.findOne(id, userId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() rawBody: unknown, @Request() req: any) {
    const validation = CreateListingSchema.safeParse(rawBody);

    if (!validation.success) {
      throw new BadRequestException(validation.error.issues);
    }

    const validatedDto: CreateListingDto = validation.data;
    return this.listingsService.create(validatedDto, req.user);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard)
  async update(
    @Param("id") id: string,
    @Body() rawBody: unknown,
    @Request() req: any,
  ) {
    const validation = UpdateListingSchema.safeParse(rawBody);

    if (!validation.success) {
      throw new BadRequestException(validation.error.issues);
    }

    const validatedDto: UpdateListingDto = validation.data;
    return this.listingsService.update(id, validatedDto, req.user.id);
  }

  @Post(":id/like")
  @UseGuards(JwtAuthGuard)
  async toggleLike(@Param("id") id: string, @Request() req: any) {
    return this.listingsService.toggleLike(id, req.user.id);
  }
}

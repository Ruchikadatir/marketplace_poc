import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Schema } from 'mongoose';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

export const UserSchema = new Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  picture: { type: String, required: true },
}, { timestamps: true });

@Module({
  imports: [MongooseModule.forFeature([{ name: 'User', schema: UserSchema }])],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [MongooseModule]
})
export class AuthModule {}

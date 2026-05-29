import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AuthService {
  constructor(@InjectModel('User') private userModel: Model<any>) {}

  async register(email: string, pass: string, username: string, name: string, picture: string) {
    const existing = await this.userModel.findOne({ $or: [{ email }, { username }] });
    if (existing) throw new ConflictException('Email or username already taken');

    const passwordHash = await bcrypt.hash(pass, 10);
    const user = await this.userModel.create({ email, passwordHash, username, name, picture });
    
    return this.generateToken(user);
  }

  async login(email: string, pass: string) {
    const user = await this.userModel.findOne({ email });
    if (!user || !(await bcrypt.compare(pass, user.passwordHash))) {
      throw new UnauthorizedException('Invalid login credentials provided');
    }
    return this.generateToken(user);
  }

  private generateToken(user: any) {
    const payload = { id: user._id.toString(), username: user.username, name: user.name, picture: user.picture };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' });
    return { token, user: payload };
  }
}
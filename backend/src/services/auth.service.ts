import jwt from 'jsonwebtoken';
import { type Response } from 'express';
import { type Types } from 'mongoose';

import { createUser, findUserByEmail } from '@/repositories/user.repository.js';
import {
  ConflictException,
  UnauthorizedException,
} from '@/utils/ApiError.util.js';
import {
  type SignUpInput,
  type SignInInput,
} from '@/validations/auth.validation.js';
import envConfig from '@/config/env.config.js';

export const signIn = async ({ email, password }: SignInInput) => {
  const user = await findUserByEmail(email);
  if (!user) throw new UnauthorizedException('Email or Password Invalid');

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new UnauthorizedException('Email or Password Invalid');

  const token = generateToken(user._id);

  return {
    user: { id: user._id, fullname: user.name, email: user.email },
    token,
  };
};

export const signUp = async ({ fullname, email, password }: SignUpInput) => {
  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    throw new ConflictException('Email already in use');
  }

  const user = await createUser({ name: fullname, email, password });
  const token = generateToken(user._id);

  return {
    token,
    user: { id: user._id, fullname: user.name, email: user.email },
  };
};

export const generateToken = (userId: Types.ObjectId) => {
  return jwt.sign({ userId }, envConfig.JWT_SECRET, {
    audience: ['user'],
    expiresIn: envConfig.JWT_EXPIRES_IN,
  });
};

export const setAuthCookie = (res: Response, token: string) => {
  res.cookie('accessToken', token, {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: envConfig.NODE_ENV === 'production',
    sameSite: envConfig.NODE_ENV === 'production' ? 'strict' : 'lax',
  });
};

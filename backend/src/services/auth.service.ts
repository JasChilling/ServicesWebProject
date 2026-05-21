import bcrypt from 'bcryptjs';
import jwt, { type Secret, type SignOptions } from 'jsonwebtoken';
import { createUser, findUserByEmail, findUserById, type User } from '../models/user.model.js';
import { UserRole } from '../shared/enums/index.js';
import { AppError, forbidden, unauthorized } from '../shared/errors.js';
import { env } from '../config/env.js';
import { loginSchema, registerSchema, type LoginInput, type RegisterInput } from '../validators/auth.validator.js';
import { validate } from '../validators/common.validator.js';

type TokenPayload = {
  sub: string;
  role: string;
};

function signToken(user: User) {
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn']
  };

  return jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret as Secret, options);
}

export function verifyToken(token: string) {
  return jwt.verify(token, env.jwtSecret) as TokenPayload;
}

export async function register(input: RegisterInput, actor?: User | null) {
  const data = validate(registerSchema, input);

  if (data.role === UserRole.ADMIN && actor?.role !== UserRole.ADMIN) {
    throw forbidden();
  }

  const passwordHash = await bcrypt.hash(data.password, 10);

  try {
    const user = await createUser({
      name: data.name,
      email: data.email,
      passwordHash,
      role: data.role
    });

    return {
      token: signToken(user),
      user
    };
  } catch (error) {
    if (
      typeof error === 'object' &&
      error &&
      'code' in error &&
      (error.code === '23505' || error.code === 'P2002')
    ) {
      throw new AppError('Email already exists', 409, 'EMAIL_EXISTS');
    }

    throw error;
  }
}

export async function login(input: LoginInput) {
  const data = validate(loginSchema, input);
  const user = await findUserByEmail(data.email);

  if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
    throw unauthorized();
  }

  return {
    token: signToken(user),
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    }
  };
}

export async function getUserFromToken(token?: string) {
  if (!token) {
    return null;
  }

  try {
    const payload = verifyToken(token);
    return await findUserById(payload.sub);
  } catch {
    return null;
  }
}

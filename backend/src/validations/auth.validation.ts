import { z } from 'zod';

export const signInSchema = z.object({
  email: z
    .email('Invalid email address')
    .max(100, 'Email must be less than 100 characters'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(50, { message: 'Password must be less than 50 characters' }),
});

export type SignInInput = z.infer<typeof signInSchema>;

export const signUpSchema = z.object({
  fullname: z
    .string()
    .min(4, 'Full Name must be at least 8 characters long')
    .max(50, 'Full name must be less than 50 characters'),
  email: z
    .email({ message: 'Invalid email address' })
    .max(100, 'Email must be less than 100 characters'),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters' })
    .max(50, { message: 'Password must be less than 50 characters' }),
});

export type SignUpInput = z.infer<typeof signUpSchema>;

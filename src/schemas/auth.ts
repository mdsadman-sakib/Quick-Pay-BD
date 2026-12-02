import { z } from 'zod';


const phoneSchema = z
  .string()
  .transform((val) => String(val || '').trim().replace(/[\s\-\(\)]/g, ''))
  .refine((val) => /^\+?\d{6,15}$/.test(val), {
    message:
      'সঠিক ফোন নম্বর দিন (যেমন 01745632145 অথবা +8801745632145)',
  });

export const DIVISIONS = [
  'Dhaka',
  'Chattogram',
  'Rajshahi',
  'Khulna',
  'Barishal',
  'Sylhet',
  'Rangpur',
  'Mymensingh',
] as const;

export const loginSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(1, 'পাসওয়ার্ড দিন'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  fullName: z.string().min(2, 'পুরো নাম কমপক্ষে ২ অক্ষরের হতে হবে'),
  division: z.enum(DIVISIONS, { message: 'অনুগ্রহ করে সঠিক বিভাগ নির্বাচন করুন' }),
  phone: phoneSchema,
  password: z
    .string()
    .min(6, 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে')
    .max(64, 'পাসওয়ার্ড অনেক বড় (সর্বোচ্চ ৬৪ অক্ষর)')
    .refine(
      (val) => {
        const weak = [
          '123456', '1234567', '12345678', '123456789', '1234567890',
        ];
        return !weak.includes(val.toLowerCase());
      },
      { message: 'এই পাসওয়ার্ডটি খুব সাধারণ। শক্তিশালী পাসওয়ার্ড দিন।' }
    )
    .refine(
      (val) => !/(.)\1{2,}/.test(val),
      { message: 'একই অক্ষর ৩ বার বা বেশি ব্যবহার করবেন না (যেমন "aaa", "111")' }
    ),
  transactionPin: z
    .union([z.string(), z.number()])
    .transform((v) => String(v))
    .pipe(z.string().regex(/^\d{4}$/, 'পিন অবশ্যই ৪ সংখ্যার হতে হবে')),
});

export type RegisterInput = z.infer<typeof registerSchema>;
import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export class LoginDto implements LoginInput {
  @ApiProperty({ type: String, example: 'admin@knownexa.com' })
  email!: string;

  @ApiProperty({ type: String, example: 'Knownexa@2026' })
  password!: string;
}

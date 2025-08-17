import { Role } from '@prisma/client';

export class PayloadTokenDto {
  sub: number;
  email: string;
  iat: number;
  exp: number;
  role: Role;
}

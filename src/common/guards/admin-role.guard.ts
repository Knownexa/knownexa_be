import {
  ForbiddenException,
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import type { Request } from 'express';
import type { AuthenticatedAdmin } from '../decorators/current-admin.decorator.js';

const ALLOWED_ADMIN_ROLES = new Set(['SUPER_ADMIN', 'ADMIN']);

@Injectable()
export class AdminRoleGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthenticatedAdmin }>();
    const role = req.user?.role;
    if (!role || !ALLOWED_ADMIN_ROLES.has(role)) {
      throw new ForbiddenException('Insufficient permissions for admin console.');
    }
    return true;
  }
}

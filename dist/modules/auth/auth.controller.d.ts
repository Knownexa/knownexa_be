import { type AuthenticatedAdmin } from '../../common/decorators/current-admin.decorator.js';
import { AuthService } from './auth.service.js';
import { type LoginInput } from './dto/login.dto.js';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(body: LoginInput): Promise<{
        accessToken: string;
        admin: {
            id: string;
            email: string;
            name: string;
            role: import("@prisma/client").$Enums.AdminRole;
        };
    }>;
    me(admin: AuthenticatedAdmin): {
        admin: AuthenticatedAdmin;
    };
}

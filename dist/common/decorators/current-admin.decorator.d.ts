export interface AuthenticatedAdmin {
    sub: string;
    email: string;
    name: string;
    role: string;
}
export declare const CurrentAdmin: (...dataOrPipes: unknown[]) => ParameterDecorator;

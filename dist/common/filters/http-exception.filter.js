var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var HttpExceptionFilter_1;
import { Catch, HttpException, HttpStatus, Logger, } from '@nestjs/common';
import { ZodError } from 'zod';
let HttpExceptionFilter = HttpExceptionFilter_1 = class HttpExceptionFilter {
    logger = new Logger(HttpExceptionFilter_1.name);
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        if (exception instanceof ZodError) {
            response.status(HttpStatus.BAD_REQUEST).json({
                statusCode: HttpStatus.BAD_REQUEST,
                error: 'Validation failed',
                message: 'Validation failed',
                details: exception.flatten().fieldErrors,
            });
            return;
        }
        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Internal server error';
        let details;
        if (exception instanceof HttpException) {
            status = exception.getStatus();
            const res = exception.getResponse();
            if (typeof res === 'string') {
                message = res;
            }
            else if (typeof res === 'object' && res !== null) {
                const resObj = res;
                if (Array.isArray(resObj.message)) {
                    message = 'Validation failed';
                    details = resObj.message;
                }
                else if (typeof resObj.error === 'string' && !resObj.message) {
                    message = resObj.error;
                }
                else if (typeof resObj.message === 'string') {
                    message = resObj.message;
                }
                if (resObj.details !== undefined) {
                    details = resObj.details;
                }
            }
        }
        else if (exception instanceof Error) {
            const pathOnly = (request.originalUrl || request.url).split('?')[0];
            this.logger.error(`Unhandled error on ${request.method} ${pathOnly}: ${exception.message}`, process.env.NODE_ENV === 'production' ? undefined : exception.stack);
        }
        response.status(status).json({
            statusCode: status,
            error: message,
            message,
            ...(details !== undefined ? { details } : {}),
        });
    }
};
HttpExceptionFilter = HttpExceptionFilter_1 = __decorate([
    Catch()
], HttpExceptionFilter);
export { HttpExceptionFilter };
//# sourceMappingURL=http-exception.filter.js.map
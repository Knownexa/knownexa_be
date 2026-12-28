import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { ZodError } from 'zod';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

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
    let details: unknown;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const resObj = res as Record<string, unknown>;
        if (Array.isArray(resObj.message)) {
          message = 'Validation failed';
          details = resObj.message;
        } else if (typeof resObj.error === 'string' && !resObj.message) {
          message = resObj.error;
        } else if (typeof resObj.message === 'string') {
          message = resObj.message;
        }
        if (resObj.details !== undefined) {
          details = resObj.details;
        }
      }
    } else if (exception instanceof Error) {
      const pathOnly = (request.originalUrl || request.url).split('?')[0];
      this.logger.error(
        `Unhandled error on ${request.method} ${pathOnly}: ${exception.message}`,
        process.env.NODE_ENV === 'production' ? undefined : exception.stack,
      );
    }

    response.status(status).json({
      statusCode: status,
      error: message,
      message,
      ...(details !== undefined ? { details } : {}),
    });
  }
}

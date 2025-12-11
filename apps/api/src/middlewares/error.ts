import type { Request, Response, NextFunction } from 'express';
import createError, { HttpError, isHttpError } from "http-errors";

export default function errorHandler(err: Error, _req: Request, res: Response, next: NextFunction): void {
    if (res.headersSent) {
        return next(err);
    }

    if (isHttpError(err)) {
        const status = err.status || 500;

        return void res.status(status).json({
            code: status,
                type: errorMap[status] || "Server Errors",
            error: {
                code: err.code || "internal_server_error",
                ...(err.type && { type: err.type }),
                message: err.message || "An internal error occurred.",
                ...(err.param && { param: err.param }),
                ...(err.doc_url && { doc_url: err.doc_url }),
                ...(err.request_log_url && { request_log_url: err.request_log_url })
            }
        });
    }

    return void res.status(500).json({
        code: 500,
        type: "Server Errors",
        error: {
            code: "internal_server_error",
            type: "api_error",
            message: err.message || "An internal error occurred.",
        },
    });
}

const errorMap: Record<number, string> = {
    200: "OK",
    400: "Bad Request",
    401: "Unauthorized",
    402: "Request Failed",
    403: "Forbidden",
    404: "Not Found",
    409: "Conflict",
    429: "Too Many Requests",
    500: "Server Errors",
    502: "Server Errors",
    503: "Server Errors",
    504: "Server Errors",
};

// Error Types
type ErrorType =
    //400
    | "idempotency_error"
    | "invalid_request_error"
    | "validation_error"
    //401
    | "authentication_error"
    //429
    | "rate_limit_error"
    //50X
    | "api_connection_error"
    | "api_error"
    ;

type ErrorCode =
    //400
    | "email_invalid" | "password_invalid" | "name_invalid" // <-- invalid regex
    | "email_already_exists"| "phone_already_exists" | "resource_already_exists" // <-- exists

    | "parameter_invalid_empty" | "parameter_invalid_integer" | "parameter_invalid_string_blank"
    | "parameter_invalid_string_empty" | "parameter_missing" | "parameter_unknown" | "parameters_exclusive"
    //401
    | "authentication_required"
    | "login_failure"
    | "token_expired"      | "token_required"      | "invalid_token"      // <-- access-token
    | "session_expired"    | "session_required"    | "invalid_session"    // <-- refresh-token
    | "api_key_expired"    | "api_key_required"    | "invalid_api_key"    // <-- api-key
    | "secret_key_expired" | "secret_key_required" | "invalid_secret_key" // <-- secret-key
    //404
    | "resource_missing"
    | string
    ;

interface HttpErrorData {
    code: ErrorCode;
    type?: ErrorType;
    message: string;
    doc_url?: string;
    request_log_url?: string | null;
    param?: string | null;
}

function createHttpError(statusCode: number, data: HttpErrorData): HttpError<number> {
    return createError(statusCode, data.message, data);
}

//#region errors/400

export const PARAMETER_MISSING_ERROR = () =>
    createHttpError(400, {
        type: "invalid_request_error",
        code: "parameter_missing",
        message: "The request was unacceptable, often due to missing a required parameter.",
    });

export const EMAIL_ALREADY_EXISTS_ERROR = () =>
    createHttpError(400, {
        code: "email_already_exists",
        message: "An account already exists with this email address.",
        param: "email",
    });

export const PHONE_ALREADY_EXISTS_ERROR = () =>
    createHttpError(400, {
        code: "phone_already_exists",
        message: "An account already exists with this phone number.",
        param: "phone",
    });

export const RESOURCE_ALREADY_EXISTS = <T>(collection: string, param: keyof T) =>
    createHttpError(400, {
        code: "resource_already_exists",
        message: `${collection.capitalize()} already exists.`,
        param: String(param),
    });

export const EMAIL_INVALID_ERROR = () =>
    createHttpError(400, {
        type: "invalid_request_error",
        code: "email_invalid",
        message: "The email address is invalid.",
    });

export const PASSWORD_INVALID_ERROR = () =>
    createHttpError(400, {
        type: "invalid_request_error",
        code: "password_invalid",
        message: "The password provided does not meet the requirements.",
    });
//#endregion

//#region errors/401

export const AUTHENTICATION_REQUIRED_ERROR = () =>
    createHttpError(401, {
        type: "authentication_error",
        code: "authentication_required",
        message: "You did not provide an API key. You need to provide your API key in the Authorization header, using Bearer auth (e.g. 'Authorization: Bearer YOUR_SECRET_KEY').",
        // message: "No API key provided.",
    });

export const LOGIN_FAILURE_ERROR = () =>
    createHttpError(401, {
        type: "authentication_error",
        code: "login_failure",
        message: "Incorrect email or password.",
    });

export const TOKEN_EXPIRED_ERROR = () =>
    createHttpError(401, {
        type: "authentication_error",
        code: "token_expired",
        message: "Expired Token provided.",
    });

export const INVALID_TOKEN_ERROR = () =>
    createHttpError(401, {
        type: "authentication_error",
        code: "invalid_token",
        message: "Invalid Token provided.",
    });

export const SESSION_EXPIRED_ERROR = () =>
    createHttpError(401, {
        type: "authentication_error",
        code: "session_expired",
        message: "Expired Session provided.",
    });

//#endregion

//#region errors/403

//TODO:
export const INSUFFICIENT_PERMISSIONS_ERROR = () =>
    createHttpError(403, {
        type: "invalid_request_error",
        code: "insufficient_permissions",
        message: "You don't have permission to access this resource. Please contact your account administrator for more information.",
    });

//#endregion

//#region errors/404

export const RESOURCE_MISSING_ERROR = (param?: string, message?: string) =>
    createHttpError(404, {
        type: "invalid_request_error",
        code: "resource_missing",
        message: message ?? "The ID provided isn’t valid. Either the resource doesn’t exist, or an ID for a different resource has been provided.",
        param,
    });

//#endregion

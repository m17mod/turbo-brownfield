import type { NextFunction, Request, Response} from "express";

// Middleware to convert empty strings to null
export default function emptyStringsToNull(req: Request, res: Response, next: NextFunction) {
    if (req.body && typeof req.body === "object") {
        req.body = Object.fromEntries(
            Object.entries(req.body).map(([k, v]) => [k, v === "" ? null : v])
        );
    }
    next();
}

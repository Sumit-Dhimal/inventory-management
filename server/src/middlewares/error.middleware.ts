import type { Request, Response, NextFunction } from "express";
import ApiError from "../utils/ApiError.js";

const errorMiddleware = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {

    console.error(err.stack);

    // Checks if the caught error is one of your custom ApiError instances
    const statusCode = err instanceof ApiError ? err.statusCode: 500;

    res.status(statusCode).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
}

export default errorMiddleware;
class ApiError extends Error {
    statusCode: number;

    constructor(statusCode: number, message: string) {
        super(message); // calls the parent constructor first (i.e. built-in error constructor)

        this.statusCode = statusCode;
        this.name = "ApiError"; // overrides the name Error as "ApiError"

        
        // records the error's location in your code while hiding the ApiError setup itself from the log. 
        // This ensures your error trace points directly to where the problem actually happened, keeping your debugging output clean.
        Error.captureStackTrace(this, this.constructor);
    }
}

export default ApiError;
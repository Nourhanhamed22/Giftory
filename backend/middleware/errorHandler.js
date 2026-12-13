// Returns 404 for unknown routes and turns every error into a JSON response.

const notFound = (req, res) => {
    res.status(404).json({ error: "Route not found" });
};

// Express knows this is an error handler because it has four arguments.
const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    // The request body is not valid JSON
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Invalid JSON body" });
    }

    // Mongoose: bad id or bad value in the request
    if (err.name === "CastError") {
        return res.status(400).json({ error: "Invalid value in the request" });
    }

    if (err.name === "ValidationError") {
        return res.status(400).json({ error: err.message });
    }

    // Other client errors (for example a body that is too large)
    const status = err.status || err.statusCode;
    if (status >= 400 && status < 500) {
        return res.status(status).json({ error: err.message });
    }

    // Anything else is a server error: log it, but do not show details to the client
    console.error("Unhandled error:", err.message);
    return res.status(500).json({ error: "Server error" });
};

module.exports = { notFound, errorHandler };
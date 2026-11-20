const ServiceError = require('./ServiceError');

function respond(res, status, msg, data = null) {
    return res.status(status).json({
        success: status < 400,
        msg,
        data
    });
}

function handleError(res, error) {
    if (error instanceof ServiceError) {
        return respond(res, error.statusCode, error.message);
    }

    console.error(error);
    return respond(res, 500, 'Internal server error');
}

module.exports = {
    respond,
    handleError
};

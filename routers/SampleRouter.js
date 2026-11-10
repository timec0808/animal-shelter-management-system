const express = require('express');

function createSampleRouter(controller) {
    const router = express.Router();

    router.get('/check-db-connection', (req, res) =>
        controller.checkDbConnection(req, res)
    );

    router.get('/demotable', (req, res) =>
        controller.getDemotable(req, res)
    );

    router.post('/initiate-demotable', (req, res) =>
        controller.initiateDemotable(req, res)
    );

    router.post('/insert-demotable', (req, res) =>
        controller.insertDemotable(req, res)
    );

    router.post('/update-name-demotable', (req, res) =>
        controller.updateNameDemotable(req, res)
    );

    router.get('/count-demotable', (req, res) =>
        controller.countDemotable(req, res)
    );

    return router;
}

module.exports = createSampleRouter;

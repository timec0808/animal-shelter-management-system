const express = require('express');

function createPetBrowsingRouter(controller) {
    const router = express.Router();

    router.post('/shelter-pets', (req, res) =>
        controller.getShelteredPets(req, res)
    );

    router.get('/shelter-pets/:petId', (req, res) =>
        controller.getShelteredPetDetails(req, res)
    );

    router.get('/shelters', (req, res) =>
        controller.getAllShelters(req, res)
    );

    router.get('/species', (req, res) =>
        controller.getAllSpecies(req, res)
    );

    return router;
}

module.exports = createPetBrowsingRouter;

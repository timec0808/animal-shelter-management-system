const express = require('express');

function createUserRouter(controller) {
    const router = express.Router();

    router.get('/profile', (req, res) =>
        controller.getUserProfile(req, res)
    );

    router.post('/register', (req, res) =>
        controller.registerUser(req, res)
    );

    router.put('/profile', (req, res) =>
        controller.updateUserProfile(req, res)
    );

    router.get('/pets', (req, res) =>
        controller.getOwnedPets(req, res)
    );

    router.post('/pets', (req, res) =>
        controller.addOwnedPet(req, res)
    );

    router.put('/pets/:petId', (req, res) =>
        controller.updateOwnedPet(req, res)
    );

    router.delete('/pets/:petId', (req, res) =>
        controller.deleteOwnedPet(req, res)
    );

    return router;
}

module.exports = createUserRouter;
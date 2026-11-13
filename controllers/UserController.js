const {
    validString,
    validEmail,
    validDate,
    validPositiveInteger,
    validFields
} = require('../utils/validation/validation');

const ServiceError = require('../utils/ServiceError');

class UserController {
    constructor(service) {
        this.service = service;
    }

    respond(res, status, msg, data = null) {
        return res.status(status).json({
            success: status < 400,
            msg,
            data
        });
    }

    handleError(res, error) {
        if (error instanceof ServiceError) {
            return this.respond(res, error.statusCode, error.message);
        }

        console.error(error);
        return this.respond(res, 500, 'Internal server error');
    }

    async getUserProfile(req, res) {
        try {
            const { email, password } = req.query;

            const rules = {
                email: validEmail,
                password: validString
            };

            if (!validFields(req.query, rules, ['email', 'password'])) {
                throw new ServiceError(400, 'Invalid input format');
            }

            const data = await this.service.getUserProfile(email, password);
            return this.respond(res, 200, 'Profile retrieved successfully', data);
        } catch (error) {
            return this.handleError(res, error);
        }
    }

    async registerUser(req, res) {
        try {
            const rules = {
                email: validEmail,
                password: validString,
                name: v => validString(v, 100),
                phone: v => validString(v, 20),
                houseNumber: v => validString(v, 20),
                street: v => validString(v, 100),
                city: v => validString(v, 100),
                postalCode: v => validString(v, 10),
                province: v => validString(v, 50)
            };

            if (!validFields(req.body, rules, Object.keys(rules))) {
                throw new ServiceError(400, 'Invalid input format');
            }

            const data = await this.service.registerUser(req.body);
            return this.respond(res, 201, 'User registered successfully', data);
        } catch (error) {
            return this.handleError(res, error);
        }
    }

    async updateUserProfile(req, res) {
        try {
            const rules = {
                email: validEmail,
                password: validString,
                newPassword: validString,
                name: v => validString(v, 100),
                phone: v => validString(v, 20),
                houseNumber: v => validString(v, 20),
                street: v => validString(v, 100),
                city: v => validString(v, 100),
                postalCode: v => validString(v, 10),
                province: v => validString(v, 50)
            };

            if (!validFields(req.body, rules, ['email', 'password'])) {
                throw new ServiceError(400, 'Invalid input format');
            }

            const { email, password, ...updates } = req.body;

            if (Object.keys(updates).length === 0 ||
                (Object.hasOwn(updates, 'province') &&
                    !Object.hasOwn(updates, 'postalCode'))) {
                throw new ServiceError(400, 'Invalid input format');
            }

            const data = await this.service.updateUserProfile(
                email, password, updates
            );

            return this.respond(res, 200, 'Profile updated successfully', data);
        } catch (error) {
            return this.handleError(res, error);
        }
    }

    async getOwnedPets(req, res) {
        try {
            const { email, password } = req.query;

            const rules = {
                email: validEmail,
                password: validString
            };

            if (!validFields(req.query, rules, ['email', 'password'])) {
                throw new ServiceError(400, 'Invalid input format');
            }

            const data = await this.service.getOwnedPets(email, password);
            return this.respond(res, 200, 'Owned pets retrieved successfully', data);
        } catch (error) {
            return this.handleError(res, error);
        }
    }

    async addOwnedPet(req, res) {
        try {
            const rules = {
                email: validEmail,
                password: validString,
                name: v => typeof v === 'string' && v.length <= 100,
                species: v => validString(v, 50),
                sex: v => ['Male', 'Female', 'Unknown'].includes(v),
                birthDate: validDate,
                licenseId: v => typeof v === 'string' && v.length <= 50
            };

            if (!validFields(
                req.body,
                rules,
                ['email', 'password', 'species', 'sex'],
                ['name', 'birthDate', 'licenseId']
            )) {
                throw new ServiceError(400, 'Invalid input format');
            }

            const { email, password, ...petData } = req.body;

            const data = await this.service.addOwnedPet(
                email, password, petData
            );

            return this.respond(res, 201, 'Owned pet added successfully', data);
        } catch (error) {
            return this.handleError(res, error);
        }
    }

    async updateOwnedPet(req, res) {
        try {
            const rules = {
                email: validEmail,
                password: validString,
                name: v => typeof v === 'string' && v.length <= 100,
                species: v => validString(v, 50),
                sex: v => ['Male', 'Female', 'Unknown'].includes(v),
                birthDate: validDate,
                licenseId: v => typeof v === 'string' && v.length <= 50
            };

            if (!validPositiveInteger(req.params.petId) ||
                !validFields(
                    req.body,
                    rules,
                    ['email', 'password'],
                    ['name', 'birthDate', 'licenseId']
                )) {
                throw new ServiceError(400, 'Invalid input format');
            }

            const { email, password, ...updates } = req.body;

            if (Object.keys(updates).length === 0) {
                throw new ServiceError(400, 'Invalid input format');
            }

            const data = await this.service.updateOwnedPet(
                Number(req.params.petId),
                email,
                password,
                updates
            );

            return this.respond(res, 200, 'Owned pet updated successfully', data);
        } catch (error) {
            return this.handleError(res, error);
        }
    }

    async deleteOwnedPet(req, res) {
        try {
            const rules = {
                email: validEmail,
                password: validString
            };

            if (!validPositiveInteger(req.params.petId) ||
                !validFields(req.body, rules, ['email', 'password'])) {
                throw new ServiceError(400, 'Invalid input format');
            }

            const { email, password } = req.body;

            await this.service.deleteOwnedPet(
                Number(req.params.petId),
                email,
                password
            );

            return this.respond(res, 200, 'Owned pet deleted successfully');
        } catch (error) {
            return this.handleError(res, error);
        }
    }
}

module.exports = UserController;
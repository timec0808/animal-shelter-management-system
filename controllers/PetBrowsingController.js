const {
    validString,
    validDate,
    validPositiveInteger,
    validFields
} = require('../utils/validation');

const { respond, handleError } = require('../utils/ControllerUtils');
const ServiceError = require('../utils/ServiceError');

class PetBrowsingController {
    constructor(service) {
        this.service = service;
    }

    async getShelteredPets(req, res) {
        try {
            const { filters, columns } = req.body;

            // Define valid operators for each attribute
            const operatorRules = {
                petId: ['=', '>', '<', '>=', '<='],
                name: ['='],
                species: ['='],
                sex: ['='],
                birthDate: ['=', '>', '<', '>=', '<='],
                intakeDate: ['=', '>', '<', '>=', '<='],
                intakeType: ['='],
                adoptionStatus: ['='],
                shelterName: ['=']
            };

            const attributeRules = {
                petId: validPositiveInteger,
                birthDate: validDate,
                intakeDate: validDate,
                sex: v => ['Male', 'Female', 'Unknown'].includes(v),
                intakeType: v => ['Stray', 'Surrender', 'Rescue'].includes(v),
                adoptionStatus: v =>
                    ['Available', 'Pending', 'Adopted', 'Unavailable'].includes(v)
            };

            const filterRules = {
                attribute: validString,
                operator: validString,
                value: () => true,
                clause: v => ['AND', 'OR'].includes(v)
            };

            const isValidFilter = (filter, index) => {
                // A valid filter must have attribute, operator, and value, and a valid clause (except for the first filter).
                if (!validFields(filter, filterRules, ['attribute', 'operator', 'value'])) {
                    return false;
                }

                const { attribute, operator, value, clause } = filter;

                // check if the operator is valid for the attribute
                if (!Object.hasOwn(operatorRules, attribute)) return false;
                if (!operatorRules[attribute].includes(operator)) return false;

                // validate the value of the attribute
                const validate = attributeRules[attribute] || validString;
                if (!validate(value)) return false;

                // validate clause
                return index === 0 ? clause === undefined : clause !== undefined;
            };

            const rules = {
                filters: Array.isArray,
                columns: Array.isArray
            };

            // validate the request body against the rules
            if (!validFields(req.body, rules, ['filters', 'columns'])) {
                throw new ServiceError(400, 'Invalid input format');
            }

            // validate every filter
            if (!filters.every(isValidFilter)) {
                throw new ServiceError(400, 'Invalid input format');
            }

            // validate every column
            if (!columns.every(v => validString(v) && Object.hasOwn(operatorRules, v))) {
                throw new ServiceError(400, 'Invalid input format');
            }

            // check if columns are unique
            if (new Set(columns).size !== columns.length) {
                throw new ServiceError(400, 'Invalid input format');
            }

            const data = await this.service.getShelteredPets(filters, columns);
            return respond(res, 200, 'Sheltered pets retrieved successfully', data);
        } catch (error) {
            return handleError(res, error);
        }
    }


    async getShelteredPetDetails(req, res) {
        try {
            const { petId } = req.params;

            if (!validPositiveInteger(petId)) {
                throw new ServiceError(400, 'Invalid pet ID');
            }

            const data = await this.service.getShelteredPetDetails(Number(petId));
            return respond(res, 200, 'Sheltered pet details retrieved successfully', data);
        } catch (error) {
            return handleError(res, error);
        }
    }

    async getAllShelters(req, res) {
        try {
            const { species, minCount, services } = req.query;

            const rules = {
                species: validString,
                minCount: validPositiveInteger,
                services: validString
            };

            if (!validFields(req.query, rules)) {
                throw new ServiceError(400, 'Invalid filter parameters');
            }

            // If minCount is provided, species must also be provided
            if (minCount !== undefined && species === undefined) {
                throw new ServiceError(400, 'Invalid filter parameters');
            }

            // convert services parameter to an array of trimmed strings
            // check if all services are valid strings and unique
            const serviceList = services === undefined ? null :
                services.split(',').map(value => value.trim());
            if (serviceList !== null) {
                const validServices = serviceList.every(value => validString(value));
                const uniqueServices = new Set(serviceList).size === serviceList.length;

                if (!validServices || !uniqueServices) {
                    throw new ServiceError(400, 'Invalid filter parameters');
                }
            }

            const data = await this.service.getAllShelters(
                species ?? null,
                minCount === undefined ? 1 : Number(minCount),
                serviceList
            );

            return respond(res, 200, 'Shelters retrieved successfully', data);
        } catch (error) {
            return handleError(res, error);
        }
    }

    async getAllSpecies(req, res) {
        try {
            if (!validFields(req.query, {})) {
                throw new ServiceError(400, 'Invalid input format');
            }

            const data = await this.service.getAllSpecies();
            return respond(res, 200, 'Species retrieved successfully', data);
        } catch (error) {
            return handleError(res, error);
        }
    }
}

module.exports = PetBrowsingController;

const { withOracleDB } = require('../utils/oracleDB');
const ServiceError = require('../utils/ServiceError');

// All input parameters are assumed to be valid, parameter validation is handled by the Controller layer.
class PetBrowsingService {
    constructor(
        petRepository,
        shelterRepository,
        speciesRepository,
        serviceRepository,
        postalCodeRepository
    ) {
        this.petRepository = petRepository;
        this.shelterRepository = shelterRepository;
        this.speciesRepository = speciesRepository;
        this.serviceRepository = serviceRepository;
        this.postalCodeRepository = postalCodeRepository;
    }

    /**
     * 2.1 Get Sheltered Pets
     * POST /api/shelter-pets
     *
     * @param {Array<{attribute, operator, value, clause?}>} filters
     * @param {string[]} columns
     *
     * Must include:
     *  Query 4: Selection
     *  Query 5: Projection
     */
    async getShelteredPets(filters, columns) {
        // TODO
    }

    /**
     * 2.2 Get Sheltered Pet Details
     * GET /api/shelter-pets/:petId
     *
     * @param {number} petId
     *
     * Must include:
     *  Query 6: Join
     */
    async getShelteredPetDetails(petId) {
        // TODO
    }

    /**
     * 2.3 Get All Shelters
     * GET /api/shelters
     *
     * @param {string|null} species
     * @param {number} minCount
     * @param {string[]|null} services
     *
     * Must include:
     *  Query 7: Aggregation with GROUP BY
     *  Query 8: Aggregation with HAVING (if species provided)
     *  Query 10: Division (if services provided)
     */
    async getAllShelters(species, minCount, services) {
        // TODO
    }

    /**
     * 2.4 Get All Species
     * GET /api/species
     *
     * No parameters.
     *
     * Must include:
     *  Query 9: Nested Aggregation with GROUP BY
     */
    async getAllSpecies() {
        // TODO
    }
}

module.exports = PetBrowsingService;

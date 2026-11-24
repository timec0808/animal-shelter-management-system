const { withOracleDB } = require('../utils/oracleDB');
const ServiceError = require('../utils/ServiceError');

// The Controller validates parameter formats.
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
        return await withOracleDB(async (connection) => {
            for (const filter of filters) {
                if (filter.attribute === 'species') {
                    await this.validateSpecies(connection, filter.value);
                }
            }

            return await this.petRepository.findShelteredPets(
                connection,
                filters,
                columns
            );
        });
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
        return await withOracleDB(async (connection) => {
            const result = await this.petRepository.findShelteredPetById(
                connection,
                petId
            );

            if (!result) {
                throw new ServiceError(404, 'Sheltered pet not found');
            }

            return {
                pet: {
                    petId: result.petId,
                    name: result.name,
                    species: result.species,
                    sex: result.sex,
                    birthDate: result.birthDate,
                    intakeDate: result.intakeDate,
                    intakeType: result.intakeType,
                    adoptionStatus: result.adoptionStatus,
                    shelterName: result.shelterName
                },
                shelter: {
                    name: result.shelterName,
                    houseNumber: result.houseNumber,
                    street: result.street,
                    city: result.city,
                    postalCode: result.postalCode,
                    phone: result.phone,
                    province: result.province
                }
            };
        });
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
        return await withOracleDB(async (connection) => {
            if (species !== null) {
                await this.validateSpecies(connection, species);
            }

            if (services !== null) {
                const existingNames = await this.serviceRepository.findExistingNames(
                    connection,
                    services
                );
                if (services.some(name => !existingNames.includes(name))) {
                    throw new ServiceError(400, 'Unknown service');
                }
            }

            let matchingNames = null;

            if (species !== null) {
                matchingNames = await this.shelterRepository.findNamesBySpecies(
                    connection,
                    species,
                    minCount
                );
            }

            if (services !== null) {
                const serviceMatches =
                    await this.shelterRepository.findNamesOfferingServices(
                        connection,
                        services
                    );

                matchingNames = matchingNames === null
                    ? serviceMatches
                    : matchingNames.filter(name => serviceMatches.includes(name));
            }

            const shelters = await this.shelterRepository.findAll(
                connection,
                matchingNames
            );

            return { shelters };
        });
    }

    async validateSpecies(connection, species) {
        if (!(await this.speciesRepository.existsByName(connection, species))) {
            throw new ServiceError(400, 'Unknown species');
        }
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
        return await withOracleDB(async (connection) => {
            const species =
                await this.speciesRepository.findAllWithShelterAverage(
                    connection
                );

            return { species };
        });
    }
}

module.exports = PetBrowsingService;

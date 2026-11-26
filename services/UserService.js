const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const { withOracleDB } = require('../utils/oracleDB');
const ServiceError = require('../utils/ServiceError');

const deriveKey = promisify(scrypt);
const scryptOptions = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

class UserService {
    constructor(userRepository, postalCodeRepository, petRepository, speciesRepository) {
        this.userRepository = userRepository;
        this.postalCodeRepository = postalCodeRepository;
        this.petRepository = petRepository;
        this.speciesRepository = speciesRepository;
    }

    /**
     * 2.1 Get User Profile
     * GET /api/users/profile
     *
     * @param {string} email - User's email address.
     * @param {string} password - User's password.
     *
     * 1. Query User by email:
     *    - If the user does not exist, return an authentication error.
     *    - Verify password against User.passwordHash.
     *    - If the password is incorrect, return an authentication error.
     * 2. Query PostalCode using User.postalCode to retrieve province.
     * 3. Query OwnedPet by ownerEmail and join Pet on petId to retrieve:
     *    - petId, name, species, sex, birthDate, licenseId.
     *    - Return an empty pets array if the user owns no pets.
     * 4. Return:
     *    - user: email, name, phone, houseNumber, street,
     *            city, postalCode, province.
     *    - pets: array of owned pet objects.
     *
     *
     * Note: This method serves as an example to help you understand
     *      how to implement the API specification and follow the project structure.
     *      Since it only performs SELECT queries, rollback is not required.
     * (You can refer to the API specification for the business logic, input parameters, return values, and possible errors.
     * You don't need to implement parameter validation, as it is already handled in the Controller layer.)
     * However, I can't guarantee its correctness yet, since the Controller hasn't been fully implemented or tested.
     */
    async getUserProfile(email, password) {
        return await withOracleDB(async (connection) => {
            const { passwordHash, ...user } = await this.authenticateUser(connection, email, password);

            // 2. Retrieve province
            const province = await this.postalCodeRepository.findProvinceByPostalCode(
                connection, user.postalCode
            );

            // 3. Retrieve owned pets
            const pets = await this.petRepository.findOwnedPetsByEmail(
                connection, email
            );

            // 4. Return profile data
            return {
                user: { ...user, province },
                pets: pets || []
            };
        });
    }

    /**
     * 2.2 Register User
     * POST /api/users/register
     *
     * @param {Object} userData
     * Required: email, password, name, phone,
     *           houseNumber, street, city, postalCode, province
     */
    async registerUser(userData) {
        const { password, province, ...user } = userData;
        return this.write(async (connection) => {
            if (await this.userRepository.findUserByEmail(connection, user.email)) {
                throw new ServiceError(409, 'Email already registered');
            }

            await this.ensurePostalCode(connection, user.postalCode, province);
            const passwordHash = await this.hashPassword(password);
            await this.userRepository.insertUser(connection, { ...user, passwordHash });
            return { user: { ...user, province }, pets: [] };
        }, 1, 'Email already registered');
    }

    /**
     * 2.3 Update User Profile
     * PUT /api/users/profile
     *
     * @param {string} email
     * @param {string} password
     * @param {Object} updates
     * Optional: newPassword, name, phone, houseNumber,
     *           street, city, postalCode, province
     */
    async updateUserProfile(email, password, updates) {
        return this.write(async (connection) => {
            const { passwordHash, ...user } = await this.authenticateUser(connection, email, password);
            const { newPassword, province, ...changes } = updates;
            if (changes.postalCode !== undefined) {
                const nextProvince = province ?? await this.postalCodeRepository.findProvinceByPostalCode(
                    connection, user.postalCode
                );
                await this.ensurePostalCode(connection, changes.postalCode, nextProvince);
            }

            const databaseChanges = newPassword === undefined
                ? changes
                : { ...changes, passwordHash: await this.hashPassword(newPassword) };
            await this.userRepository.updateUser(connection, email, databaseChanges);
            const { passwordHash: updatedHash, ...updatedUser } =
                await this.userRepository.findUserByEmail(connection, email);
            const updatedProvince = await this.postalCodeRepository.findProvinceByPostalCode(
                connection, updatedUser.postalCode
            );
            return { ...updatedUser, province: updatedProvince };
        });
    }

    /**
     * 2.4 Get Owned Pets
     * GET /api/users/pets
     *
     * @param {string} email
     * @param {string} password
     */
    async getOwnedPets(email, password) {
        return withOracleDB(async (connection) => {
            await this.authenticateUser(connection, email, password);
            const pets = await this.petRepository.findOwnedPetsByEmail(connection, email);
            return { pets };
        });
    }

    /**
     * 2.5 Add Owned Pet
     * POST /api/users/pets
     *
     * @param {string} email
     * @param {string} password
     * @param {Object} petData
     * Required: species, sex
     * Optional: name, birthDate, licenseId (nullable)
     */
    async addOwnedPet(email, password, petData) {
        return this.write(async (connection) => {
            await this.authenticateUser(connection, email, password);
            await this.validateSpecies(connection, petData.species);

            const petId = await this.petRepository.insertPet(connection, petData);
            try {
                await this.petRepository.insertOwnedPet(connection, petId, email, petData.licenseId ?? null);
            } catch (error) {
                if (error.errorNum === 1) {
                    throw new ServiceError(409, 'License ID already exists');
                }
                throw error;
            }
            const [pet] = await this.petRepository.findOwnedPetsByEmail(connection, email, petId);
            return pet;
        });
    }

    /**
     * 2.6 Update Owned Pet
     * PUT /api/users/pets/:petId
     *
     * @param {number} petId
     * @param {string} email
     * @param {string} password
     * @param {Object} updates
     * Optional: name, species, sex, birthDate, licenseId
     */
    async updateOwnedPet(petId, email, password, updates) {
        return this.write(async (connection) => {
            await this.authenticateUser(connection, email, password);
            await this.requireOwnedPet(connection, email, petId);

            const { licenseId, ...petUpdates } = updates;
            if (petUpdates.species !== undefined) {
                await this.validateSpecies(connection, petUpdates.species);
            }
            await this.petRepository.updatePet(connection, petId, petUpdates);
            if (licenseId !== undefined) {
                await this.petRepository.updateOwnedPetLicense(connection, petId, licenseId);
            }
            const [pet] = await this.petRepository.findOwnedPetsByEmail(connection, email, petId);
            return pet;
        }, 1, 'License ID already exists');
    }

    /**
     * 2.7 Delete Owned Pet
     * DELETE /api/users/pets/:petId
     *
     * @param {number} petId
     * @param {string} email
     * @param {string} password
     */
    async deleteOwnedPet(petId, email, password) {
        return this.write(async (connection) => {
            await this.authenticateUser(connection, email, password);
            await this.requireOwnedPet(connection, email, petId);
            await this.petRepository.deletePet(connection, petId);
        }, 2292, 'Pet cannot be deleted because it is referenced by other records');
    }

    async authenticateUser(connection, email, password) {
        const user = await this.userRepository.findUserByEmail(connection, email);
        if (!user || !(await this.verifyPassword(password, user.passwordHash))) {
            throw new ServiceError(401, 'Invalid email or password');
        }
        return user;
    }

    async ensurePostalCode(connection, postalCode, province) {
        let storedProvince = await this.postalCodeRepository.findProvinceByPostalCode(connection, postalCode);
        if (storedProvince === null) {
            try {
                await this.postalCodeRepository.insertPostalCode(connection, postalCode, province);
                return;
            } catch (error) {
                if (error.errorNum !== 1) throw error;
                storedProvince = await this.postalCodeRepository.findProvinceByPostalCode(connection, postalCode);
            }
        }
        if (storedProvince !== province) {
            throw new ServiceError(400, 'Postal code and province do not match');
        }
    }

    async validateSpecies(connection, species) {
        if (!(await this.speciesRepository.existsByName(connection, species))) {
            throw new ServiceError(400, 'Invalid species');
        }
    }

    async requireOwnedPet(connection, email, petId) {
        if (!(await this.petRepository.lockOwnedPet(connection, email, petId))) {
            throw new ServiceError(404, 'Owned pet not found');
        }
    }

    async write(action, conflictError, conflictMessage) {
        return withOracleDB(async (connection) => {
            try {
                const result = await action(connection);
                await connection.commit();
                return result;
            } catch (error) {
                await connection.rollback();
                if (conflictError !== undefined && error.errorNum === conflictError) {
                    throw new ServiceError(409, conflictMessage);
                }
                throw error;
            }
        });
    }

    async hashPassword(password) {
        const salt = randomBytes(16).toString('hex');
        const key = await deriveKey(password, salt, 64, scryptOptions);
        return `scrypt:${salt}:${key.toString('hex')}`;
    }

    /**
     * Verify a password against the stored password hash.
     *
     * @param {string} password - Plaintext password.
     * @param {string} passwordHash - Stored password hash.
     * @returns {Promise<boolean>} Whether the password matches.
     */
    async verifyPassword(password, passwordHash) {
        // The original sample accounts store the demo password as plaintext.
        if (passwordHash === '1234') return password === '1234';

        const match = /^scrypt:([a-f0-9]{32}):([a-f0-9]{128})$/.exec(passwordHash);
        if (!match) return false;

        const [, salt, hash] = match;
        const key = await deriveKey(password, salt, 64, scryptOptions);
        return timingSafeEqual(key, Buffer.from(hash, 'hex'));
    }
}

module.exports = UserService;

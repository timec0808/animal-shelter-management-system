const { withOracleDB } = require('../utils/oracleDB');
const ServiceError = require('../utils/ServiceError');

class UserService {
    constructor(userRepository, postalCodeRepository, petRepository) {
        this.userRepository = userRepository;
        this.postalCodeRepository = postalCodeRepository;
        this.petRepository = petRepository;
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
            // 1. Authenticate user
            const user = await this.userRepository.findUserByEmail(
                connection, email
            );

            // Example assumes passwordHash stores a password hash.
            // Replace this helper with the project's password verification utility.
            if (!user || !(await this.verifyPassword(password, user.passwordHash))) {
                throw new ServiceError(401, "Invalid email or password");
            }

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
                user: {
                    email: user.email,
                    name: user.name,
                    phone: user.phone,
                    houseNumber: user.houseNumber,
                    street: user.street,
                    city: user.city,
                    postalCode: user.postalCode,
                    province: province
                },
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
        // TODO: TBD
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
        // TODO: TBD
    }

    /**
     * 2.4 Get Owned Pets
     * GET /api/users/pets
     *
     * @param {string} email
     * @param {string} password
     */
    async getOwnedPets(email, password) {
        // TODO: TBD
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
        // TODO: TBD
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
        // TODO: TBD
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
        // TODO: TBD
    }

    /**
     * Verify a password against the stored password hash.
     *
     * @param {string} password - Plaintext password.
     * @param {string} passwordHash - Stored password hash.
     * @returns {Promise<boolean>} Whether the password matches.
     */
    async verifyPassword(password, passwordHash) {
        // TODO: TBD
        return true;
    }
}

module.exports = UserService;
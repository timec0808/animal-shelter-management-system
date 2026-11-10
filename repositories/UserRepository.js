const oracledb = require('oracledb');

class UserRepository {
    // Return the user record, or null if not found.
    async findUserByEmail(connection, email) {
        const result = await connection.execute(
            `SELECT email AS "email",
                    passwordHash AS "passwordHash",
                    name AS "name",
                    phone AS "phone",
                    houseNumber AS "houseNumber",
                    street AS "street",
                    city AS "city",
                    postalCode AS "postalCode"
             FROM "User"
             WHERE email = :email`,
            { email },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows[0] || null;
    }
}

module.exports = UserRepository;

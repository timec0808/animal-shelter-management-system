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

    async insertUser(connection, user) {
        await connection.execute(
            `INSERT INTO "User"
                (email, passwordHash, name, phone, houseNumber, street, city, postalCode)
             VALUES
                (:email, :passwordHash, :name, :phone, :houseNumber, :street, :city, :postalCode)`,
            user
        );
    }

    async updateUser(connection, email, updates) {
        const fields = ['passwordHash', 'name', 'phone', 'houseNumber', 'street', 'city', 'postalCode']
            .filter(field => Object.hasOwn(updates, field));
        const assignments = fields.map(field => `${field} = :${field}`).join(', ');
        const binds = Object.fromEntries(fields.map(field => [field, updates[field]]));
        await connection.execute(
            `UPDATE "User" SET ${assignments} WHERE email = :email`,
            { ...binds, email }
        );
    }
}

module.exports = UserRepository;

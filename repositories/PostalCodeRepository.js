const oracledb = require('oracledb');

class PostalCodeRepository {
    // Return the province for the given postal code, or null if not found.
    async findProvinceByPostalCode(connection, postalCode) {
        const result = await connection.execute(
            `SELECT province AS "province"
             FROM PostalCode
             WHERE postalCode = :postalCode`,
            { postalCode },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows[0]?.province || null;
    }

    async insertPostalCode(connection, postalCode, province) {
        await connection.execute(
            `INSERT INTO PostalCode (postalCode, province) VALUES (:postalCode, :province)`,
            { postalCode, province }
        );
    }
}

module.exports = PostalCodeRepository;

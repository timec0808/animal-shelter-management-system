const oracledb = require('oracledb');

class PetRepository {
    // Return an array of owned pets, or an empty array if none are found.
    async findOwnedPetsByEmail(connection, email) {
        const result = await connection.execute(
            `SELECT p.petId, p.name, p.species, p.sex,
                    p.birthDate, op.licenseId
             FROM OwnedPet op 
             JOIN Pet p ON op.petId = p.petId
             WHERE op.ownerEmail = :email
             ORDER BY p.petId`,
            { email },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows.map(row => ({
            petId: row.PETID,
            name: row.NAME,
            species: row.SPECIES,
            sex: row.SEX,
            birthDate: row.BIRTHDATE? row.BIRTHDATE.toISOString().slice(0, 10) : null,
            licenseId: row.LICENSEID
        }));
    }
}

module.exports = PetRepository;

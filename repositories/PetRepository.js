const oracledb = require('oracledb');

class PetRepository {
    // Return an array of owned pets, or an empty array if none are found.
    async findOwnedPetsByEmail(connection, email, petId = null) {
        const petFilter = petId === null ? '' : 'AND p.petId = :petId';
        const binds = petId === null ? { email } : { email, petId };
        const result = await connection.execute(
            `SELECT p.petId, p.name, p.species, p.sex,
                    TO_CHAR(p.birthDate, 'YYYY-MM-DD') AS birthDate, op.licenseId
             FROM OwnedPet op 
             JOIN Pet p ON op.petId = p.petId
             WHERE op.ownerEmail = :email ${petFilter}
             ORDER BY p.petId`,
            binds,
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows.map(row => ({
            petId: row.PETID,
            name: row.NAME,
            species: row.SPECIES,
            sex: row.SEX,
            birthDate: row.BIRTHDATE,
            licenseId: row.LICENSEID
        }));
    }

    async lockOwnedPet(connection, email, petId) {
        const result = await connection.execute(
            `SELECT p.petId
             FROM Pet p JOIN OwnedPet op ON op.petId = p.petId
             WHERE p.petId = :petId AND op.ownerEmail = :email
             FOR UPDATE OF p.petId`,
            { email, petId }
        );
        return result.rows.length > 0;
    }

    async insertPet(connection, { name = null, species, sex, birthDate = null }) {
        const result = await connection.execute(
            `INSERT INTO Pet (name, species, sex, birthDate)
             VALUES (:name, :species, :sex, TO_DATE(:birthDate, 'YYYY-MM-DD'))
             RETURNING petId INTO :petId`,
            { name, species, sex, birthDate, petId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } }
        );
        return result.outBinds.petId[0];
    }

    async insertOwnedPet(connection, petId, email, licenseId) {
        await connection.execute(
            `INSERT INTO OwnedPet (petId, ownerEmail, licenseId)
             VALUES (:petId, :email, :licenseId)`,
            { petId, email, licenseId }
        );
    }

    async updatePet(connection, petId, updates) {
        const fields = ['name', 'species', 'sex', 'birthDate']
            .filter(field => Object.hasOwn(updates, field));
        if (fields.length === 0) return;

        const assignments = fields.map(field => field === 'birthDate'
            ? "birthDate = TO_DATE(:birthDate, 'YYYY-MM-DD')"
            : `${field} = :${field}`).join(', ');
        const binds = Object.fromEntries(fields.map(field => [field, updates[field]]));
        await connection.execute(
            `UPDATE Pet SET ${assignments} WHERE petId = :petId`,
            { ...binds, petId }
        );
    }

    async updateOwnedPetLicense(connection, petId, licenseId) {
        await connection.execute(
            `UPDATE OwnedPet SET licenseId = :licenseId WHERE petId = :petId`,
            { petId, licenseId }
        );
    }

    async deletePet(connection, petId) {
        await connection.execute('DELETE FROM Pet WHERE petId = :petId', { petId });
    }

    async findShelteredPets(connection, filters, columns) {
        const attributeColumns = {
            petId: 'P.petId',
            name: 'P.name',
            species: 'P.species',
            sex: 'P.sex',
            birthDate: 'P.birthDate',
            intakeDate: 'SP.intakeDate',
            intakeType: 'SP.intakeType',
            adoptionStatus: 'SP.adoptionStatus',
            shelterName: 'SP.shelterName'
        };

        const operators = {
            '=': '=',
            '>': '>',
            '<': '<',
            '>=': '>=',
            '<=': '<='
        };

        const projectionColumns = {
            petId: 'P.petId AS "petId"',
            name: 'P.name AS "name"',
            species: 'P.species AS "species"',
            sex: 'P.sex AS "sex"',
            birthDate: `TO_CHAR(P.birthDate, 'YYYY-MM-DD') AS "birthDate"`,
            intakeDate: `TO_CHAR(SP.intakeDate, 'YYYY-MM-DD') AS "intakeDate"`,
            intakeType: 'SP.intakeType AS "intakeType"',
            adoptionStatus: 'SP.adoptionStatus AS "adoptionStatus"',
            shelterName: 'SP.shelterName AS "shelterName"'
        };

        const selectionBinds = {};
        const conditions = filters.map((filter, index) => {
            const bindName = `filterValue${index}`;
            const column = attributeColumns[filter.attribute];
            const operator = operators[filter.operator];
            const clause = index === 0
                ? ''
                : `${filter.clause === 'AND' ? 'AND' : 'OR'} `;

            selectionBinds[bindName] = filter.attribute === 'petId'
                ? Number(filter.value)
                : filter.value;

            if (filter.attribute === 'name') {
                return `${clause}LOWER(${column}) LIKE '%' || LOWER(:${bindName}) || '%'`;
            }

            if (filter.attribute === 'birthDate' || filter.attribute === 'intakeDate') {
                return `${clause}${column} ${operator} TO_DATE(:${bindName}, 'YYYY-MM-DD')`;
            }

            return `${clause}${column} ${operator} :${bindName}`;
        });

        const whereClause = conditions.length > 0
            ? `WHERE ${conditions.join(' ')}`
            : '';

        // Selection and projection are separate queries as required by the API specification.
        const selectionResult = await connection.execute(
            `SELECT P.petId
             FROM Pet P
             JOIN ShelteredPet SP ON P.petId = SP.petId
             ${whereClause}`,
            selectionBinds
        );

        const petIds = selectionResult.rows.map(row => row[0]);
        if (petIds.length === 0) {
            return { pets: [] };
        }

        const selectedColumns = [
            'petId',
            ...columns.filter(column => column !== 'petId')
        ];

        const projectionExpressions = selectedColumns.map(
            column => projectionColumns[column]
        );

        const projectionBinds = Object.fromEntries(
            petIds.map((petId, index) => [`petId${index}`, petId])
        );
        const petIdPlaceholders = petIds
            .map((_, index) => `:petId${index}`)
            .join(', ');

        const projectionResult = await connection.execute(
            `SELECT ${projectionExpressions.join(', ')}
             FROM Pet P
             JOIN ShelteredPet SP ON P.petId = SP.petId
             WHERE P.petId IN (${petIdPlaceholders})
             ORDER BY P.petId`,
            projectionBinds,
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return { pets: projectionResult.rows };
    }

    async findShelteredPetById(connection, petId) {
        const result = await connection.execute(
            `SELECT P.petId AS "petId",
                    P.name AS "name",
                    P.species AS "species",
                    P.sex AS "sex",
                    TO_CHAR(P.birthDate, 'YYYY-MM-DD') AS "birthDate",
                    TO_CHAR(SP.intakeDate, 'YYYY-MM-DD') AS "intakeDate",
                    SP.intakeType AS "intakeType",
                    SP.adoptionStatus AS "adoptionStatus",
                    SP.shelterName AS "shelterName",
                    S.houseNumber AS "houseNumber",
                    S.street AS "street",
                    S.city AS "city",
                    S.postalCode AS "postalCode",
                    S.phone AS "phone",
                    PC.province AS "province"
             FROM Pet P
             JOIN ShelteredPet SP ON P.petId = SP.petId
             JOIN Shelter S ON SP.shelterName = S.name
             JOIN PostalCode PC ON S.postalCode = PC.postalCode
             WHERE P.petId = :petId`,
            { petId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows[0] || null;
    }
}

module.exports = PetRepository;

const oracledb = require('oracledb');

class ShelterRepository { 
    
    async findNamesBySpecies(connection, species, minCount) {
        const result = await connection.execute(
            `SELECT SP.shelterName AS "shelterName"
             FROM ShelteredPet SP
             JOIN Pet P ON SP.petId = P.petId
             WHERE P.species = :species
             GROUP BY SP.shelterName
             HAVING COUNT(SP.petId) >= :minCount`,
            { species, minCount },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows.map(row => row.shelterName);
    }

    async findNamesOfferingServices(connection, services) {
        const binds = Object.fromEntries(
            services.map((service, index) => [`service${index}`, service])
        );
        const placeholders = services
            .map((_, index) => `:service${index}`)
            .join(', ');

        const result = await connection.execute(
            `SELECT S.name AS "shelterName"
             FROM Shelter S
             WHERE NOT EXISTS (
                 SELECT 1
                 FROM Service SV
                 WHERE SV.name IN (${placeholders})
                   AND NOT EXISTS (
                       SELECT 1
                       FROM Offers O
                       WHERE O.shelterName = S.name
                         AND O.serviceName = SV.name
                   )
             )`,
            binds,
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows.map(row => row.shelterName);
    }

    async findAll(connection, shelterNames = null) {
        if (shelterNames !== null && shelterNames.length === 0) {
            return [];
        }

        const binds = shelterNames === null
            ? {}
            : Object.fromEntries(
                shelterNames.map((name, index) => [`shelter${index}`, name])
            );
        const whereClause = shelterNames === null
            ? ''
            : `WHERE S.name IN (${shelterNames
                .map((_, index) => `:shelter${index}`)
                .join(', ')})`;

        const result = await connection.execute(
            `SELECT S.name AS "name",
                    S.houseNumber AS "houseNumber",
                    S.street AS "street",
                    S.city AS "city",
                    S.postalCode AS "postalCode",
                    S.phone AS "phone",
                    COUNT(SP.petId) AS "petCount",
                    PC.province AS "province"
             FROM Shelter S
             JOIN PostalCode PC ON S.postalCode = PC.postalCode
             LEFT JOIN ShelteredPet SP ON S.name = SP.shelterName
             ${whereClause}
             GROUP BY S.name, S.houseNumber, S.street, S.city,
                      S.postalCode, S.phone, PC.province
             ORDER BY S.name`,
            binds,
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows;
    }

}

module.exports = ShelterRepository;

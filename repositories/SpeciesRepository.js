const oracledb = require('oracledb');

class SpeciesRepository { 

    async existsByName(connection, species) {
        const result = await connection.execute(
            `SELECT 1 FROM Species WHERE species = :species`,
            { species }
        );

        return result.rows.length > 0;
    }
    
    async findAllWithShelterAverage(connection) {
        const result = await connection.execute(
            `SELECT S.species AS "species",
                    S.animalClass AS "animalClass",
                    S.dietType AS "dietType",
                    NVL(ROUND(AVG(SC.petCount), 2), 0) AS "shelter_avg_count"
             FROM Species S
             LEFT JOIN (
                 SELECT S2.species,
                        SH.name AS shelterName,
                        COUNT(SP.petId) AS petCount
                 FROM Species S2
                 CROSS JOIN Shelter SH
                 LEFT JOIN (ShelteredPet SP JOIN Pet P ON SP.petId = P.petId)
                   ON SP.shelterName = SH.name
                  AND P.species = S2.species
                 GROUP BY S2.species, SH.name
             ) SC ON S.species = SC.species
             GROUP BY S.species, S.animalClass, S.dietType
             ORDER BY S.species`,
            {},
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows;
    }

}

module.exports = SpeciesRepository;

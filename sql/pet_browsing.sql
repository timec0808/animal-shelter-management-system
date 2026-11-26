-- Query 4: Select sheltered pets using individual filtering conditions
-- (AND/OR clauses are selected by the user through dropdowns)
SELECT P.petId
FROM Pet P
         JOIN ShelteredPet SP ON P.petId = SP.petId
WHERE P.species = 'Dog'
    AND P.sex = 'Male'
    AND P.birthDate >= DATE '2022-01-01'
    OR P.species = 'Cat';


-- Query 5: Retrieve user-selected attributes of sheltered pets
-- (petId is always returned by the API but only displayed when selected)
SELECT
    P.petId, P.name, P.species, P.sex, P.birthDate,
    SP.adoptionStatus, SP.shelterName
FROM Pet P
JOIN ShelteredPet SP ON P.petId = SP.petId
WHERE P.petId IN (6,8);

-- Query 6: Retrieve all attributes of a specific sheltered pet, including the shelter's address and province
SELECT
    P.petId, P.name AS petName, P.species, P.sex, P.birthDate,
    SP.intakeDate, SP.intakeType, SP.adoptionStatus, SP.shelterName,
    S.houseNumber, S.street, S.city, S.postalCode, S.phone,
    PC.province
FROM Pet P
         JOIN ShelteredPet SP ON P.petId = SP.petId
         JOIN Shelter S ON SP.shelterName = S.name
         JOIN PostalCode PC ON S.postalCode = PC.postalCode
WHERE P.petId = 8;

-- Query 7: Retrieve all shelters and count the total number of sheltered pets at each shelter
SELECT S.name, S.houseNumber, S.street, S.city, S.postalCode, S.phone,
       COUNT(SP.petId) AS petCount,
       PC.province
FROM Shelter S
JOIN PostalCode PC ON S.postalCode = PC.postalCode
LEFT JOIN ShelteredPet SP ON S.name = SP.shelterName
GROUP BY S.name, S.houseNumber, S.street, S.city,
         S.postalCode, S.phone, PC.province
ORDER BY S.name;

-- Query 8: Find shelters that have at least a specified number of sheltered pets
--          belonging to a selected species
SELECT SP.shelterName
FROM ShelteredPet SP
JOIN Pet P ON SP.petId = P.petId
WHERE P.species = 'Cat'
GROUP BY SP.shelterName
HAVING COUNT(SP.petId) >= 2;

-- Query 9: Calculate the average number of sheltered pets per shelter for each species using nested aggregation
SELECT S.species, S.animalClass, S.dietType,
       NVL(ROUND(AVG(SC.petCount), 2), 0) AS shelter_avg_count
FROM Species S
         LEFT JOIN (
    SELECT S2.species,SH.name AS shelterName,
           COUNT(SP.petId) AS petCount
    FROM Species S2
             CROSS JOIN Shelter SH
             LEFT JOIN (ShelteredPet SP JOIN Pet P ON SP.petId = P.petId)
                       ON SP.shelterName = SH.name AND P.species = S2.species
    GROUP BY S2.species, SH.name
) SC ON S.species = SC.species
GROUP BY S.species, S.animalClass, S.dietType
ORDER BY S.species;

-- Query 10: Find shelters that offer every service in the selected set using division
SELECT S.name
FROM Shelter S
WHERE NOT EXISTS (
    SELECT 1
    FROM Service SV
    WHERE SV.name IN ('Pet Adoption', 'Shelter Visit')
      AND NOT EXISTS (
        SELECT 1
        FROM Offers O
        WHERE O.shelterName = S.name
          AND O.serviceName = SV.name
    )
);
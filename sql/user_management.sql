-- Record the SQL queries used in the implementation here.

-- Get user information by email.
SELECT email AS "email",
       passwordHash AS "passwordHash",
       name AS "name",
       phone AS "phone",
       houseNumber AS "houseNumber",
       street AS "street",
       city AS "city",
       postalCode AS "postalCode"
FROM "User"
WHERE email = 'alice@example.com';


-- Get province by postal code.
SELECT province AS "province"
FROM PostalCode
WHERE postalCode = 'V6T 1Z4';


-- Get all owned pets for a user.
SELECT p.petId,
       p.name,
       p.species,
       p.sex,
       p.birthDate,
       op.licenseId
FROM OwnedPet op
         JOIN Pet p ON op.petId = p.petId
WHERE op.ownerEmail = 'alice@example.com'
ORDER BY p.petId;


-- Query 1: Add a new owned pet for a user.
INSERT INTO Pet (petId, name, species, sex, birthDate)
VALUES (1001, 'Buddy', 'Dog', 'Male', DATE '2023-05-10');

INSERT INTO OwnedPet (petId, licenseId, ownerEmail)
VALUES (1001, 'LIC-1001', 'alice@example.com');

-- Query 2: Update owned pet information (species is a FK)
UPDATE Pet
SET name = 'Max',
    species = 'Dog',
    sex = 'Male',
    birthDate = DATE '2023-06-15'
WHERE petId = 1001;

-- Query 3: Delete an owned pet for a user. (OwnedPet entry will also be deleted)
DELETE FROM Pet
WHERE petId = 1001;

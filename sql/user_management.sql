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
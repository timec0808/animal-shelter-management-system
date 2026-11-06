-- TABLES CREATION
-- 1. Species
CREATE TABLE Species
(
    species     VARCHAR2(50) PRIMARY KEY,
    animalClass VARCHAR2(20) NOT NULL,
    dietType    VARCHAR2(20) NOT NULL,
    CHECK (animalClass IN ('Mammal', 'Bird', 'Reptile', 'Amphibian', 'Fish')),
    CHECK (dietType IN ('Carnivore', 'Herbivore', 'Omnivore'))
);

-- 2. Postal Code
CREATE TABLE PostalCode
(
    postalCode VARCHAR2(10) PRIMARY KEY,
    province   VARCHAR2(50) NOT NULL
);

-- 3. Position
CREATE TABLE Position
(
    position VARCHAR2(100) PRIMARY KEY,
    salary   NUMBER(12, 2) NOT NULL,
    CHECK (salary >= 0)
);

-- 4. Pet
CREATE TABLE Pet
(
    petId     NUMBER(10) PRIMARY KEY,
    name      VARCHAR2(100),
    species   VARCHAR2(50) NOT NULL,
    sex       VARCHAR2(10) NOT NULL,
    birthDate DATE,
    FOREIGN KEY (species) REFERENCES Species (species),
    CHECK (sex IN ('Male', 'Female', 'Unknown'))
);

-- 5. User
CREATE TABLE "User"
(
    email       VARCHAR2(255) PRIMARY KEY,
    name        VARCHAR2(100) NOT NULL,
    phone       VARCHAR2(20)  NOT NULL,
    houseNumber VARCHAR2(20)  NOT NULL,
    street      VARCHAR2(100) NOT NULL,
    city        VARCHAR2(100) NOT NULL,
    postalCode  VARCHAR2(10)  NOT NULL,
    FOREIGN KEY (postalCode) REFERENCES PostalCode (postalCode)
);

-- 6. Shelter
CREATE TABLE Shelter
(
    name        VARCHAR2(100) PRIMARY KEY,
    houseNumber VARCHAR2(20)  NOT NULL,
    street      VARCHAR2(100) NOT NULL,
    city        VARCHAR2(100) NOT NULL,
    postalCode  VARCHAR2(10)  NOT NULL,
    phone       VARCHAR2(20)  NOT NULL,
    FOREIGN KEY (postalCode) REFERENCES PostalCode (postalCode)
);

-- 7. Service
CREATE TABLE Service
(
    name        VARCHAR2(100) PRIMARY KEY,
    description VARCHAR2(1000)
);

-- 8. OwnedPet
CREATE TABLE OwnedPet
(
    petId      NUMBER(10) PRIMARY KEY,
    licenseId  VARCHAR2(50) UNIQUE,
    ownerEmail VARCHAR2(255) NOT NULL,
    FOREIGN KEY (petId) REFERENCES Pet (petId),
    FOREIGN KEY (ownerEmail) REFERENCES "User" (email)
);

-- 9. ShelteredPet
CREATE TABLE ShelteredPet
(
    petId          NUMBER(10) PRIMARY KEY,
    intakeDate     DATE,
    intakeType     VARCHAR2(20)                     NOT NULL,
    adoptionStatus VARCHAR2(20) DEFAULT 'Available' NOT NULL,
    shelterName    VARCHAR2(100)                    NOT NULL,
    FOREIGN KEY (petId) REFERENCES Pet (petId),
    FOREIGN KEY (shelterName) REFERENCES Shelter (name),
    CHECK (intakeType IN ('Stray', 'Surrender', 'Rescue')),
    CHECK (adoptionStatus IN ('Available', 'Pending', 'Adopted', 'Unavailable'))
);

-- 10. Staff
CREATE TABLE Staff
(
    email       VARCHAR2(255) PRIMARY KEY,
    position    VARCHAR2(100) NOT NULL,
    hireDate    DATE          NOT NULL,
    shelterName VARCHAR2(100) NOT NULL,
    FOREIGN KEY (email) REFERENCES "User" (email),
    FOREIGN KEY (position) REFERENCES Position (position),
    FOREIGN KEY (shelterName) REFERENCES Shelter (name)
);

-- 11. Offers
CREATE TABLE Offers
(
    shelterName VARCHAR2(100),
    serviceName VARCHAR2(100),
    price       NUMBER(10, 2) NOT NULL,
    PRIMARY KEY (shelterName, serviceName),
    FOREIGN KEY (shelterName) REFERENCES Shelter (name),
    FOREIGN KEY (serviceName) REFERENCES Service (name),
    CHECK (price >= 0)
);

-- 12. ServiceAppointment
CREATE TABLE ServiceAppointment
(
    appointmentNumber NUMBER(10) PRIMARY KEY,
    bookingDateTime   TIMESTAMP                        NOT NULL,
    serviceDateTime   TIMESTAMP,
    status            VARCHAR2(20) DEFAULT 'Scheduled' NOT NULL,
    userEmail         VARCHAR2(255)                    NOT NULL,
    shelterName       VARCHAR2(100)                    NOT NULL,
    serviceName       VARCHAR2(100)                    NOT NULL,
    FOREIGN KEY (userEmail) REFERENCES "User" (email),
    FOREIGN KEY (shelterName, serviceName)
        REFERENCES Offers (shelterName, serviceName),
    CHECK (status IN ('Scheduled', 'Completed', 'Cancelled'))
);

-- 13. AdoptionApplication
CREATE TABLE AdoptionApplication
(
    applicationNumber NUMBER(10) PRIMARY KEY,
    applicationDate   DATE                           NOT NULL,
    decisionDate      DATE,
    applicationStatus VARCHAR2(20) DEFAULT 'Pending' NOT NULL,
    petId             NUMBER(10)                     NOT NULL,
    FOREIGN KEY (petId) REFERENCES ShelteredPet (petId),
    CHECK (applicationStatus IN ('Pending', 'Approved', 'Rejected', 'Withdrawn'))
);

-- 14. AdoptionAppointment
CREATE TABLE AdoptionAppointment
(
    appointmentNumber NUMBER(10) PRIMARY KEY,
    homeVisitDate     DATE,
    applicationNumber NUMBER(10) NOT NULL UNIQUE,
    FOREIGN KEY (appointmentNumber)
        REFERENCES ServiceAppointment (appointmentNumber),
    FOREIGN KEY (applicationNumber)
        REFERENCES AdoptionApplication (applicationNumber)
);

-- 15. PetCareAppointment
CREATE TABLE PetCareAppointment
(
    appointmentNumber NUMBER(10) PRIMARY KEY,
    petHealthNotes    VARCHAR2(1000),
    petId             NUMBER(10) NOT NULL,
    FOREIGN KEY (appointmentNumber)
        REFERENCES ServiceAppointment (appointmentNumber),
    FOREIGN KEY (petId) REFERENCES OwnedPet (petId)
);

-- 16. Event
CREATE TABLE Event
(
    eventId     NUMBER(10) PRIMARY KEY,
    title       VARCHAR2(200) NOT NULL,
    "DATE"      DATE          NOT NULL,
    type        VARCHAR2(50)  NOT NULL,
    description VARCHAR2(1000),
    shelterName VARCHAR2(100) NOT NULL,
    FOREIGN KEY (shelterName) REFERENCES Shelter (name),
    CHECK (type IN (
                    'Fundraising',
                    'Volunteer orientation',
                    'Clinic',
                    'Educational workshop',
                    'Other'
        ))
);

-- 17. ParticipatesIn
CREATE TABLE ParticipatesIn
(
    userEmail VARCHAR2(255),
    eventId   NUMBER(10),
    role      VARCHAR2(100),
    PRIMARY KEY (userEmail, eventId),
    FOREIGN KEY (userEmail) REFERENCES "User" (email),
    FOREIGN KEY (eventId) REFERENCES Event (eventId)
);


-- INSERTION
-- 1. Species
INSERT INTO Species (species, animalClass, dietType)
VALUES ('Cat', 'Mammal', 'Carnivore');

INSERT INTO Species (species, animalClass, dietType)
VALUES ('Dog', 'Mammal', 'Omnivore');

INSERT INTO Species (species, animalClass, dietType)
VALUES ('Rabbit', 'Mammal', 'Herbivore');

INSERT INTO Species (species, animalClass, dietType)
VALUES ('Lizard', 'Reptile', 'Carnivore');

INSERT INTO Species (species, animalClass, dietType)
VALUES ('Parrot', 'Bird', 'Omnivore');

INSERT INTO Species (species, animalClass, dietType)
VALUES ('Mouse', 'Mammal', 'Omnivore');


-- 2. Postal Code
INSERT INTO PostalCode (postalCode, province)
VALUES ('V6T 1Z4', 'BC');

INSERT INTO PostalCode (postalCode, province)
VALUES ('V5K 0A1', 'BC');

INSERT INTO PostalCode (postalCode, province)
VALUES ('V3T 0A1', 'BC');

INSERT INTO PostalCode (postalCode, province)
VALUES ('T2P 1J9', 'AB');

INSERT INTO PostalCode (postalCode, province)
VALUES ('M5V 2T6', 'ON');


-- 3. Position
INSERT INTO Position (position, salary)
VALUES ('Manager', 75000);

INSERT INTO Position (position, salary)
VALUES ('Veterinarian', 110000);

INSERT INTO Position (position, salary)
VALUES ('Animal Care Specialist', 52000);

INSERT INTO Position (position, salary)
VALUES ('Adoption Coordinator', 58000);

INSERT INTO Position (position, salary)
VALUES ('Receptionist', 42000);


-- 4. Pet
INSERT INTO Pet (petId, name, species, sex, birthDate)
VALUES (1, 'Tom', 'Cat', 'Male', DATE '2022-03-15');

INSERT INTO Pet (petId, name, species, sex, birthDate)
VALUES (2, 'Jerry', 'Mouse', 'Male', DATE '2024-08-20');

INSERT INTO Pet (petId, name, species, sex, birthDate)
VALUES (3, 'Spike', 'Dog', 'Male', DATE '2021-07-20');

INSERT INTO Pet (petId, name, species, sex, birthDate)
VALUES (4, 'Cyno', 'Dog', 'Male', DATE '2024-08-20');

INSERT INTO Pet (petId, name, species, sex, birthDate)
VALUES (5, 'Coco', 'Rabbit', 'Female', DATE '2023-01-10');

INSERT INTO Pet (petId, name, species, sex, birthDate)
VALUES (6, 'Tyke', 'Dog', 'Male', DATE '2023-05-12');

INSERT INTO Pet (petId, name, species, sex, birthDate)
VALUES (7, 'Tuffy', 'Mouse', 'Male', DATE '2024-02-18');

INSERT INTO Pet (petId, name, species, sex, birthDate)
VALUES (8, 'Luna', 'Cat', 'Female', DATE '2022-09-10');

INSERT INTO Pet (petId, name, species, sex, birthDate)
VALUES (9, 'Kiwi', 'Parrot', 'Female', DATE '2021-06-25');

INSERT INTO Pet (petId, name, species, sex, birthDate)
VALUES (10, 'Rango', 'Lizard', 'Male', DATE '2020-11-03');


-- 5. User
INSERT INTO "User"
    (email, name, phone, houseNumber, street, city, postalCode)
VALUES ('alice@example.com', 'Alice Chen', '604-555-0101',
        '123', 'Main Street', 'Vancouver', 'V5K 0A1');

INSERT INTO "User"
    (email, name, phone, houseNumber, street, city, postalCode)
VALUES ('bob@example.com', 'Bob Smith', '604-555-0102',
        '456', 'University Boulevard', 'Vancouver', 'V6T 1Z4');

INSERT INTO "User"
    (email, name, phone, houseNumber, street, city, postalCode)
VALUES ('carol@example.com', 'Carol Lee', '604-555-0103',
        '789', 'King George Boulevard', 'Surrey', 'V3T 0A1');

INSERT INTO "User"
    (email, name, phone, houseNumber, street, city, postalCode)
VALUES ('emma@example.com', 'Emma Wilson', '416-555-0105',
        '202', 'King Street West', 'Toronto', 'M5V 2T6');

INSERT INTO "User"
    (email, name, phone, houseNumber, street, city, postalCode)
VALUES ('daniel@example.com', 'Daniel Wang', '403-555-0104',
        '101', 'Centre Street', 'Calgary', 'T2P 1J9');

INSERT INTO "User"
    (email, name, phone, houseNumber, street, city, postalCode)
VALUES ('sarah@example.com', 'Sarah Johnson', '604-555-0201',
        '310', 'Main Street', 'Vancouver', 'V5K 0A1');

INSERT INTO "User"
    (email, name, phone, houseNumber, street, city, postalCode)
VALUES ('michael@example.com', 'Michael Brown', '604-555-0202',
        '420', 'University Boulevard', 'Vancouver', 'V6T 1Z4');

INSERT INTO "User"
    (email, name, phone, houseNumber, street, city, postalCode)
VALUES ('olivia@example.com', 'Olivia Davis', '604-555-0203',
        '530', 'King George Boulevard', 'Surrey', 'V3T 0A1');

INSERT INTO "User"
    (email, name, phone, houseNumber, street, city, postalCode)
VALUES ('james@example.com', 'James Miller', '403-555-0204',
        '640', 'Centre Street', 'Calgary', 'T2P 1J9');

INSERT INTO "User"
    (email, name, phone, houseNumber, street, city, postalCode)
VALUES ('sophia@example.com', 'Sophia Taylor', '416-555-0205',
        '750', 'King Street West', 'Toronto', 'M5V 2T6');


-- 6. Shelter
INSERT INTO Shelter
    (name, houseNumber, street, city, postalCode, phone)
VALUES ('Vancouver Animal Shelter', '100', 'Main Street',
        'Vancouver', 'V5K 0A1', '604-555-1001');

INSERT INTO Shelter
    (name, houseNumber, street, city, postalCode, phone)
VALUES ('UBC Pet Rescue', '200', 'University Boulevard',
        'Vancouver', 'V6T 1Z4', '604-555-1002');

INSERT INTO Shelter
    (name, houseNumber, street, city, postalCode, phone)
VALUES ('Surrey Animal Rescue', '300', 'King George Boulevard',
        'Surrey', 'V3T 0A1', '604-555-1003');

INSERT INTO Shelter
    (name, houseNumber, street, city, postalCode, phone)
VALUES ('Calgary Pet Haven', '400', 'Centre Street',
        'Calgary', 'T2P 1J9', '403-555-1004');

INSERT INTO Shelter
    (name, houseNumber, street, city, postalCode, phone)
VALUES ('Toronto Animal Care', '500', 'King Street West',
        'Toronto', 'M5V 2T6', '416-555-1005');


-- 7. Service
INSERT INTO Service (name, description)
VALUES ('Pet Adoption',
        'Adoption consultation and assistance for prospective pet adopters.');

INSERT INTO Service (name, description)
VALUES ('Shelter Visit',
        'Scheduled visits to meet sheltered animals and tour the shelter.');

INSERT INTO Service (name, description)
VALUES ('Pet Care Service',
        'Pet vaccination, spay and neuter, microchip implantation, and license registration.');

INSERT INTO Service (name, description)
VALUES ('Lost Pet Reclaim',
        'Assistance for owners reclaiming lost pets from the shelter.');

INSERT INTO Service (name, description)
VALUES ('Pet Surrender/rehoming',
        'Assistance with surrendering or rehoming pets.');


-- 8. OwnedPet
INSERT INTO OwnedPet (petId, licenseId, ownerEmail)
VALUES (1, 'LIC-001', 'alice@example.com');

INSERT INTO OwnedPet (petId, licenseId, ownerEmail)
VALUES (2, NULL, 'bob@example.com');

INSERT INTO OwnedPet (petId, licenseId, ownerEmail)
VALUES (3, 'LIC-003', 'carol@example.com');

INSERT INTO OwnedPet (petId, licenseId, ownerEmail)
VALUES (4, 'LIC-004', 'emma@example.com');

INSERT INTO OwnedPet (petId, licenseId, ownerEmail)
VALUES (5, NULL, 'daniel@example.com');

INSERT INTO OwnedPet (petId, licenseId, ownerEmail)
VALUES (6, NULL, 'alice@example.com');

-- 9. ShelteredPet
INSERT INTO ShelteredPet
    (petId, intakeDate, intakeType, adoptionStatus, shelterName)
VALUES (6, DATE '2026-08-10', 'Surrender', 'Adopted',
        'Vancouver Animal Shelter');

INSERT INTO ShelteredPet
    (petId, intakeDate, intakeType, adoptionStatus, shelterName)
VALUES (7, DATE '2026-08-15', 'Rescue', 'Pending',
        'UBC Pet Rescue');

INSERT INTO ShelteredPet
    (petId, intakeDate, intakeType, adoptionStatus, shelterName)
VALUES (8, DATE '2026-09-01', 'Stray', 'Available',
        'Surrey Animal Rescue');

INSERT INTO ShelteredPet
    (petId, intakeDate, intakeType, adoptionStatus, shelterName)
VALUES (9, DATE '2026-09-12', 'Surrender', 'Available',
        'Calgary Pet Haven');

INSERT INTO ShelteredPet
    (petId, intakeDate, intakeType, adoptionStatus, shelterName)
VALUES (10, DATE '2026-10-01', 'Rescue', 'Unavailable',
        'Toronto Animal Care');


-- 10. Staff
INSERT INTO Staff (email, position, hireDate, shelterName)
VALUES ('sarah@example.com', 'Manager',
        DATE '2023-04-15', 'Vancouver Animal Shelter');

INSERT INTO Staff (email, position, hireDate, shelterName)
VALUES ('michael@example.com', 'Veterinarian',
        DATE '2022-06-01', 'UBC Pet Rescue');

INSERT INTO Staff (email, position, hireDate, shelterName)
VALUES ('olivia@example.com', 'Animal Care Specialist',
        DATE '2024-01-20', 'Surrey Animal Rescue');

INSERT INTO Staff (email, position, hireDate, shelterName)
VALUES ('james@example.com', 'Adoption Coordinator',
        DATE '2023-09-10', 'Calgary Pet Haven');

INSERT INTO Staff (email, position, hireDate, shelterName)
VALUES ('sophia@example.com', 'Receptionist',
        DATE '2025-02-05', 'Toronto Animal Care');


-- 11. Offers
INSERT INTO Offers (shelterName, serviceName, price)
VALUES ('Vancouver Animal Shelter', 'Pet Adoption', 50);

INSERT INTO Offers (shelterName, serviceName, price)
VALUES ('Vancouver Animal Shelter', 'Shelter Visit', 0);

INSERT INTO Offers (shelterName, serviceName, price)
VALUES ('Vancouver Animal Shelter', 'Pet Care Service', 75);

INSERT INTO Offers (shelterName, serviceName, price)
VALUES ('UBC Pet Rescue', 'Pet Adoption', 40);

INSERT INTO Offers (shelterName, serviceName, price)
VALUES ('UBC Pet Rescue', 'Pet Care Service', 65);

INSERT INTO Offers (shelterName, serviceName, price)
VALUES ('UBC Pet Rescue', 'Shelter Visit', 0);

INSERT INTO Offers (shelterName, serviceName, price)
VALUES ('Surrey Animal Rescue', 'Pet Adoption', 45);

INSERT INTO Offers (shelterName, serviceName, price)
VALUES ('Surrey Animal Rescue', 'Pet Care Service', 70);

INSERT INTO Offers (shelterName, serviceName, price)
VALUES ('Surrey Animal Rescue', 'Lost Pet Reclaim', 20);

INSERT INTO Offers (shelterName, serviceName, price)
VALUES ('Calgary Pet Haven', 'Pet Adoption', 55);

INSERT INTO Offers (shelterName, serviceName, price)
VALUES ('Calgary Pet Haven', 'Pet Care Service', 80);

INSERT INTO Offers (shelterName, serviceName, price)
VALUES ('Calgary Pet Haven', 'Pet Surrender/rehoming', 30);

INSERT INTO Offers (shelterName, serviceName, price)
VALUES ('Toronto Animal Care', 'Pet Adoption', 60);

INSERT INTO Offers (shelterName, serviceName, price)
VALUES ('Toronto Animal Care', 'Pet Care Service', 85);

INSERT INTO Offers (shelterName, serviceName, price)
VALUES ('Toronto Animal Care', 'Lost Pet Reclaim', 25);


-- 12. ServiceAppointment
-- Adoption appointments
INSERT INTO ServiceAppointment
(appointmentNumber, bookingDateTime, serviceDateTime, status,
 userEmail, shelterName, serviceName)
VALUES (101, TIMESTAMP '2026-10-01 09:00:00',
        TIMESTAMP '2026-10-05 10:00:00', 'Completed',
        'alice@example.com', 'Vancouver Animal Shelter', 'Pet Adoption');

INSERT INTO ServiceAppointment
(appointmentNumber, bookingDateTime, serviceDateTime, status,
 userEmail, shelterName, serviceName)
VALUES (102, TIMESTAMP '2026-10-03 11:00:00',
        TIMESTAMP '2026-10-28 14:00:00', 'Scheduled',
        'bob@example.com', 'UBC Pet Rescue', 'Pet Adoption');

INSERT INTO ServiceAppointment
(appointmentNumber, bookingDateTime, serviceDateTime, status,
 userEmail, shelterName, serviceName)
VALUES (103, TIMESTAMP '2026-10-05 13:00:00',
        TIMESTAMP '2026-10-12 11:00:00', 'Completed',
        'carol@example.com', 'Surrey Animal Rescue', 'Pet Adoption');

INSERT INTO ServiceAppointment
(appointmentNumber, bookingDateTime, serviceDateTime, status,
 userEmail, shelterName, serviceName)
VALUES (104, TIMESTAMP '2026-10-08 10:00:00',
        TIMESTAMP '2026-10-15 15:00:00', 'Cancelled',
        'emma@example.com', 'Calgary Pet Haven', 'Pet Adoption');

INSERT INTO ServiceAppointment
(appointmentNumber, bookingDateTime, serviceDateTime, status,
 userEmail, shelterName, serviceName)
VALUES (105, TIMESTAMP '2026-10-10 14:00:00',
        TIMESTAMP '2026-10-30 09:00:00', 'Scheduled',
        'daniel@example.com', 'Toronto Animal Care', 'Pet Adoption');

-- Pet care appointments
INSERT INTO ServiceAppointment
(appointmentNumber, bookingDateTime, serviceDateTime, status,
 userEmail, shelterName, serviceName)
VALUES (106, TIMESTAMP '2026-10-02 08:30:00',
        TIMESTAMP '2026-10-06 10:00:00', 'Completed',
        'alice@example.com', 'Vancouver Animal Shelter', 'Pet Care Service');

INSERT INTO ServiceAppointment
(appointmentNumber, bookingDateTime, serviceDateTime, status,
 userEmail, shelterName, serviceName)
VALUES (107, TIMESTAMP '2026-10-04 09:30:00',
        TIMESTAMP '2026-10-29 11:00:00', 'Scheduled',
        'bob@example.com', 'UBC Pet Rescue', 'Pet Care Service');

INSERT INTO ServiceAppointment
(appointmentNumber, bookingDateTime, serviceDateTime, status,
 userEmail, shelterName, serviceName)
VALUES (108, TIMESTAMP '2026-10-06 12:00:00',
        TIMESTAMP '2026-10-14 13:00:00', 'Completed',
        'carol@example.com', 'Surrey Animal Rescue', 'Pet Care Service');

INSERT INTO ServiceAppointment
(appointmentNumber, bookingDateTime, serviceDateTime, status,
 userEmail, shelterName, serviceName)
VALUES (109, TIMESTAMP '2026-10-09 10:30:00',
        TIMESTAMP '2026-10-31 14:00:00', 'Scheduled',
        'emma@example.com', 'Calgary Pet Haven', 'Pet Care Service');

INSERT INTO ServiceAppointment
(appointmentNumber, bookingDateTime, serviceDateTime, status,
 userEmail, shelterName, serviceName)
VALUES (110, TIMESTAMP '2026-10-11 15:00:00',
        TIMESTAMP '2026-11-02 10:00:00', 'Scheduled',
        'daniel@example.com', 'Toronto Animal Care', 'Pet Care Service');


-- 13. AdoptionApplication
INSERT INTO AdoptionApplication
(applicationNumber, applicationDate, decisionDate, applicationStatus, petId)
VALUES (201, DATE '2026-10-01', DATE '2026-10-04', 'Approved', 6);

INSERT INTO AdoptionApplication
(applicationNumber, applicationDate, decisionDate, applicationStatus, petId)
VALUES (202, DATE '2026-10-03', NULL, 'Pending', 7);

INSERT INTO AdoptionApplication
(applicationNumber, applicationDate, decisionDate, applicationStatus, petId)
VALUES (203, DATE '2026-10-05', DATE '2026-10-11', 'Rejected', 8);

INSERT INTO AdoptionApplication
(applicationNumber, applicationDate, decisionDate, applicationStatus, petId)
VALUES (204, DATE '2026-10-08', DATE '2026-10-10', 'Withdrawn', 9);

INSERT INTO AdoptionApplication
(applicationNumber, applicationDate, decisionDate, applicationStatus, petId)
VALUES (205, DATE '2026-10-10', NULL, 'Pending', 10);


-- 14. AdoptionAppointment
INSERT INTO AdoptionAppointment
    (appointmentNumber, homeVisitDate, applicationNumber)
VALUES (101, DATE '2026-10-03', 201);

INSERT INTO AdoptionAppointment
    (appointmentNumber, homeVisitDate, applicationNumber)
VALUES (102, DATE '2026-10-29', 202);

INSERT INTO AdoptionAppointment
    (appointmentNumber, homeVisitDate, applicationNumber)
VALUES (103, DATE '2026-10-10', 203);

INSERT INTO AdoptionAppointment
    (appointmentNumber, homeVisitDate, applicationNumber)
VALUES (104, NULL, 204);

INSERT INTO AdoptionAppointment
    (appointmentNumber, homeVisitDate, applicationNumber)
VALUES (105, DATE '2026-11-01', 205);


-- 15. PetCareAppointment
INSERT INTO PetCareAppointment
    (appointmentNumber, petHealthNotes, petId)
VALUES (106, 'Routine vaccination for Tom.', 1);

INSERT INTO PetCareAppointment
    (appointmentNumber, petHealthNotes, petId)
VALUES (107, 'General health assessment for Jerry.', 2);

INSERT INTO PetCareAppointment
    (appointmentNumber, petHealthNotes, petId)
VALUES (108, 'Microchip registration for Spike.', 3);

INSERT INTO PetCareAppointment
    (appointmentNumber, petHealthNotes, petId)
VALUES (109, 'Vaccination and wellness check for Cyno.', 4);

INSERT INTO PetCareAppointment
    (appointmentNumber, petHealthNotes, petId)
VALUES (110, 'Routine health examination for Coco.', 5);


-- 16. Event
INSERT INTO Event
    (eventId, title, "DATE", type, description, shelterName)
VALUES (301, 'Paws for a Cause', DATE '2026-11-05',
        'Fundraising', 'Community fundraiser for shelter animals.',
        'Vancouver Animal Shelter');

INSERT INTO Event
    (eventId, title, "DATE", type, description, shelterName)
VALUES (302, 'New Volunteer Welcome', DATE '2026-11-08',
        'Volunteer orientation', 'Introduction and training for new volunteers.',
        'UBC Pet Rescue');

INSERT INTO Event
    (eventId, title, "DATE", type, description, shelterName)
VALUES (303, 'Community Pet Health Day', DATE '2026-11-12',
        'Clinic', 'Basic pet health checks and vaccination information.',
        'Surrey Animal Rescue');

INSERT INTO Event
    (eventId, title, "DATE", type, description, shelterName)
VALUES (304, 'Responsible Pet Ownership', DATE '2026-11-15',
        'Educational workshop', 'Workshop on pet care and responsible ownership.',
        'Calgary Pet Haven');

INSERT INTO Event
    (eventId, title, "DATE", type, description, shelterName)
VALUES (305, 'Winter Shelter Fundraiser', DATE '2026-12-01',
        'Fundraising', 'Fundraising event to support winter shelter operations.',
        'Toronto Animal Care');


-- 17. ParticipatesIn
INSERT INTO ParticipatesIn (userEmail, eventId, role)
VALUES ('alice@example.com', 301, 'Attendee');

INSERT INTO ParticipatesIn (userEmail, eventId, role)
VALUES ('bob@example.com', 301, 'Volunteer');

INSERT INTO ParticipatesIn (userEmail, eventId, role)
VALUES ('carol@example.com', 302, 'Participant');

INSERT INTO ParticipatesIn (userEmail, eventId, role)
VALUES ('emma@example.com', 303, 'Attendee');

INSERT INTO ParticipatesIn (userEmail, eventId, role)
VALUES ('daniel@example.com', 304, 'Participant');

INSERT INTO ParticipatesIn (userEmail, eventId, role)
VALUES ('alice@example.com', 305, 'Donor');

INSERT INTO ParticipatesIn (userEmail, eventId, role)
VALUES ('bob@example.com', 305, 'Attendee');


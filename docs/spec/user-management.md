# User Management

## 1. Business Requirements

- Users can log in using their email and password to view their profile, including personal information and owned pets.
  (Users receive an error message if their account does not exist or their credentials are incorrect.)
- Users can register a new account and then view their profile after successful registration.
  (Users receive an error message if they attempt to register with an email that already exists.)
- Users can update their personal information.
- Users can add, view, update, and delete their owned pets.

**Note**: 
- Users must provide their email and password for every subsequent account-related request.
- The page refreshes after every successful modification to display the latest information.

### Backend Responsibilities

**Controller**
- Validate request parameters, including required fields, data types, formats, and unsupported fields.
- Call the corresponding Service methods.
- Handle exceptions and return standardized HTTP responses.

**Service**
- Implement business logic and enforce business rules.
- Handle authentication, authorization, and database transactions.
- Throw `ServiceError` for business failures.

**Repository**
- Execute SQL queries and database operations.
- Return database results to the Service.
- Contain no business logic or HTTP-related logic.

---

## 2. API Specifications
### 2.1 Get User Profile
`GET /api/users/profile`

**Business Logic:**
1. Validate the email and password.
2. Query User by email; return an error if not found.
3. Verify the password against `passwordHash`; return an error if incorrect.
4. Retrieve the user's province from PostalCode using `postalCode`.
5. Retrieve the user's owned pets by joining OwnedPet and Pet.
6. Return the user information and owned pets.

**Request Format:**
```http
GET /api/users/profile?email={email}&password={password}
```

**Parameter Validation:**
- `email`: Required, non-empty string, valid email format, max 255 characters.
- `password`: Required, non-empty string.

**Response Format (200 OK):**
```json
{
  "success": true,
  "msg": "Profile retrieved successfully",
  "data": {
    "user": {
      "email": "string",
      "name": "string",
      "phone": "string",
      "houseNumber": "string",
      "street": "string",
      "city": "string",
      "postalCode": "string",
      "province": "string"
    },
    "pets": [
      {
        "petId": "number",
        "name": "string | null",
        "species": "string",
        "sex": "Male | Female | Unknown",
        "birthDate": "YYYY-MM-DD | null",
        "licenseId": "string | null"
      }
    ]
  }
}
```

If the user has no owned pets, return `"pets": []`.

**Failure Responses:**

400 Bad Request (Invalid or missing parameters)
```json
{
  "success": false,
  "msg": "Invalid input format",
  "data": null
}
```

401 Unauthorized (User not found or incorrect password)
```json
{
  "success": false,
  "msg": "Invalid email or password",
  "data": null
}
```

500 Internal Server Error (Database or server error)
```json
{
  "success": false,
  "msg": "Internal server error",
  "data": null
}
```

---

### 2.2 Register User
`POST /api/users/register`

**Business Logic:**
1. Validate all required parameters.
2. Query User by email; return an error if the email already exists.
3. Query PostalCode by postalCode:
  - If it exists, verify that the province matches; return an error if it does not.
  - If it does not exist, insert the postal code and province.
4. Hash the password and insert the new user.
5. If any insertion fails, roll back the transaction and return an appropriate error.
6. If successful, commit the transaction, retrieve and return the registered user's information (including province).

**Request Format:**
```http
POST /api/users/register
Content-Type: application/json
```

```json
{
  "email": "string",
  "password": "string",
  "name": "string",
  "phone": "string",
  "houseNumber": "string",
  "street": "string",
  "city": "string",
  "postalCode": "string",
  "province": "string"
}
```

**Parameter Validation:**
- `email`: Required, non-empty string, valid email format, max 255 characters.
- `password`: Required, non-empty string.
- `name`: Required, non-empty string, max 100 characters.
- `phone`: Required, non-empty string, max 20 characters.
- `houseNumber`: Required, non-empty string, max 20 characters.
- `street`: Required, non-empty string, max 100 characters.
- `city`: Required, non-empty string, max 100 characters.
- `postalCode`: Required, non-empty string, max 10 characters.
- `province`: Required, non-empty string, max 50 characters.

**Response Format (201 Created):**
```json
{
  "success": true,
  "msg": "User registered successfully",
  "data": {
    "user": {
      "email": "string",
      "name": "string",
      "phone": "string",
      "houseNumber": "string",
      "street": "string",
      "city": "string",
      "postalCode": "string",
      "province": "string"
    },
    "pets": []
  }
}
```

**Failure Responses:**

400 Bad Request (Invalid or missing parameters)
```json
{
  "success": false,
  "msg": "Invalid input format",
  "data": null
}
```

400 Bad Request (Postal code and province mismatch)
```json
{
  "success": false,
  "msg": "Postal code and province do not match",
  "data": null
}
```

409 Conflict (Email already registered)
```json
{
  "success": false,
  "msg": "Email already registered",
  "data": null
}
```

500 Internal Server Error (Database or server error)
```json
{
  "success": false,
  "msg": "Internal server error",
  "data": null
}
```
---

### 2.3 Update User Profile
`PUT /api/users/profile`

**Business Logic:**
1. Validate email, password, and all provided update fields.
2. Query User by email and verify the password; return an error if authentication fails.
3. If postalCode is provided:
  - Use the provided province, or the user's existing province if omitted.
  - If the postal code exists, verify that its province matches; otherwise, insert the new postal code and province.
4. If newPassword is provided, hash it before updating passwordHash.
5. Update only the provided fields in User, including postalCode and passwordHash if applicable.
6. If any database operation fails, roll back the transaction and return an error.
7. If successful, commit the transaction, retrieve and return the updated user information.

**Request Format:**
```http
PUT /api/users/profile
Content-Type: application/json
```

```json
{
  "email": "string",
  "password": "string",
  "newPassword": "string",
  "name": "string",
  "phone": "string",
  "houseNumber": "string",
  "street": "string",
  "city": "string",
  "postalCode": "string",
  "province": "string"
}
```

Only include fields that need to be updated, except email and password, which are required. Omitted fields remain unchanged. Null or empty values are not allowed.

**Parameter Validation:**
- `email`: Required, valid email format, max 255 characters.
- `password`: Required, non-empty string.
- `newPassword`: Optional, non-empty string.
- `name`: Optional, non-empty string, max 100 characters.
- `phone`: Optional, non-empty string, max 20 characters.
- `houseNumber`: Optional, non-empty string, max 20 characters.
- `street`: Optional, non-empty string, max 100 characters.
- `city`: Optional, non-empty string, max 100 characters.
- `postalCode`: Optional, non-empty string, max 10 characters.
- `province`: Optional, non-empty string, max 50 characters; only allowed when postalCode is provided.
- At least one update field must be provided.
- Unsupported fields and null values are not allowed.

**Response Format (200 OK):**
```json
{
  "success": true,
  "msg": "Profile updated successfully",
  "data": {
    "email": "string",
    "name": "string",
    "phone": "string",
    "houseNumber": "string",
    "street": "string",
    "city": "string",
    "postalCode": "string",
    "province": "string"
  }
}
```

**Failure Responses:**

400 Bad Request (Invalid or missing parameters)
```json
{
  "success": false,
  "msg": "Invalid input format",
  "data": null
}
```

400 Bad Request (Postal code and province mismatch)
```json
{
  "success": false,
  "msg": "Postal code and province do not match",
  "data": null
}
```

401 Unauthorized (User not found or incorrect password)
```json
{
  "success": false,
  "msg": "Invalid email or password",
  "data": null
}
```

500 Internal Server Error (Database or server error)
```json
{
  "success": false,
  "msg": "Internal server error",
  "data": null
}
```

---

### 2.4 Get Owned Pets
`GET /api/users/pets`

**Business Logic:**
1. Query User by email and verify the password; return an error if authentication fails.
2. Query OwnedPet by ownerEmail and join Pet using petId.
3. Return the user's owned pets. If no pets are found, return an empty array.

**Request Format:**
```http
GET /api/users/pets?email={email}&password={password}
```

**Parameter Validation:**
- `email`: Required, non-empty string, valid email format, max 255 characters.
- `password`: Required, non-empty string.

**Response Format (200 OK):**
```json
{
  "success": true,
  "msg": "Owned pets retrieved successfully",
  "data": {
    "pets": [
      {
        "petId": "number",
        "name": "string | null",
        "species": "string",
        "sex": "Male | Female | Unknown",
        "birthDate": "YYYY-MM-DD | null",
        "licenseId": "string | null"
      }
    ]
  }
}
```

If the user has no owned pets, return `"pets": []`.

**Failure Responses:**

400 Bad Request (Invalid or missing parameters)
```json
{
  "success": false,
  "msg": "Invalid input format",
  "data": null
}
```

401 Unauthorized (User not found or incorrect password)
```json
{
  "success": false,
  "msg": "Invalid email or password",
  "data": null
}
```

500 Internal Server Error (Database or server error)
```json
{
  "success": false,
  "msg": "Internal server error",
  "data": null
}
```

---

### 2.5 Add Owned Pet
`POST /api/users/pets`

**Business Logic:**
1. Validate all provided pet fields.
2. Query User by email and verify the password; return an error if authentication fails.
3. Verify that the species exists in Species; return an error if not found.
4. If licenseId is provided, check whether it is already in use; return an error if it exists.
5. Insert the pet into Pet (petId is auto-generated).
6. Insert the petId, licenseId, and ownerEmail into OwnedPet.
7. If any insertion fails, roll back the transaction and return an error.
8. If successful, commit the transaction, retrieve and return the newly added pet.

**Request Format:**
```http
POST /api/users/pets
Content-Type: application/json
```

```json
{
  "email": "string",
  "password": "string",
  "name": "string | null",
  "species": "string",
  "sex": "Male | Female | Unknown",
  "birthDate": "YYYY-MM-DD | null",
  "licenseId": "string | null"
}
```

**Parameter Validation:**
- `email`: Required, valid email format, max 255 characters.
- `password`: Required, non-empty string.
- `name`: Optional, string or null, max 100 characters.
- `species`: Required, non-empty string, max 50 characters; must exist in Species.
- `sex`: Required, one of `Male`, `Female`, `Unknown`.
- `birthDate`: Optional, valid date in YYYY-MM-DD format or null.
- `licenseId`: Optional, string or null, max 50 characters; must be unique if provided.
- `petId`: Automatically generated; not required in the request.

**Response Format (201 Created):**
```json
{
  "success": true,
  "msg": "Owned pet added successfully",
  "data": {
    "petId": "number",
    "name": "string | null",
    "species": "string",
    "sex": "Male | Female | Unknown",
    "birthDate": "YYYY-MM-DD | null",
    "licenseId": "string | null"
  }
}
```

**Failure Responses:**

400 Bad Request (Invalid or missing parameters)
```json
{
  "success": false,
  "msg": "Invalid input format",
  "data": null
}
```

400 Bad Request (Species does not exist)
```json
{
  "success": false,
  "msg": "Invalid species",
  "data": null
}
```

401 Unauthorized (User not found or incorrect password)
```json
{
  "success": false,
  "msg": "Invalid email or password",
  "data": null
}
```

409 Conflict (License ID already exists)
```json
{
  "success": false,
  "msg": "License ID already exists",
  "data": null
}
```

500 Internal Server Error (Database or server error)
```json
{
  "success": false,
  "msg": "Internal server error",
  "data": null
}
```

### 2.6 Update Owned Pet
`PUT /api/users/pets/:petId`

**Business Logic:**
1. Validate petId, email, password, and all provided update fields.
2. Query User by email and verify the password; return an error if authentication fails.
3. Query OwnedPet by petId; return an error if the pet does not exist or does not belong to the user.
4. If species is provided, verify that it exists in Species.
5. If licenseId is provided and not null, verify that it is not already used by another pet.
6. Update only the provided fields in Pet and OwnedPet.
7. If any database operation fails, roll back the transaction and return an error.
8. If successful, commit the transaction, retrieve and return the updated pet.

**Request Format:**
```http
PUT /api/users/pets/{petId}
Content-Type: application/json
```

```json
{
  "email": "string",
  "password": "string",
  "name": "string | null",
  "species": "string",
  "sex": "Male | Female | Unknown",
  "birthDate": "YYYY-MM-DD | null",
  "licenseId": "string | null"
}
```

Only include fields that need to be updated, except email and password, which are required. Omitted fields remain unchanged. Null values are allowed only for nullable fields.

**Parameter Validation:**
- `petId`: Required path parameter, positive integer.
- `email`: Required, valid email format, max 255 characters.
- `password`: Required, non-empty string.
- `name`: Optional, string or null, max 100 characters.
- `species`: Optional, non-empty string, max 50 characters; must exist in Species.
- `sex`: Optional, one of `Male`, `Female`, `Unknown`.
- `birthDate`: Optional, valid date in YYYY-MM-DD format or null.
- `licenseId`: Optional, string or null, max 50 characters; must be unique if not null.
- At least one update field must be provided.

**Response Format (200 OK):**
```json
{
  "success": true,
  "msg": "Owned pet updated successfully",
  "data": {
    "petId": "number",
    "name": "string | null",
    "species": "string",
    "sex": "Male | Female | Unknown",
    "birthDate": "YYYY-MM-DD | null",
    "licenseId": "string | null"
  }
}
```

**Failure Responses:**

400 Bad Request (Invalid or missing parameters)
```json
{
  "success": false,
  "msg": "Invalid input format",
  "data": null
}
```

400 Bad Request (Species does not exist)
```json
{
  "success": false,
  "msg": "Invalid species",
  "data": null
}
```

401 Unauthorized (User not found or incorrect password)
```json
{
  "success": false,
  "msg": "Invalid email or password",
  "data": null
}
```

404 Not Found (Pet does not exist or does not belong to the user)
```json
{
  "success": false,
  "msg": "Owned pet not found",
  "data": null
}
```

409 Conflict (License ID already exists)
```json
{
  "success": false,
  "msg": "License ID already exists",
  "data": null
}
```

500 Internal Server Error (Database or server error)
```json
{
  "success": false,
  "msg": "Internal server error",
  "data": null
}
```

### 2.7 Delete Owned Pet
`DELETE /api/users/pets/:petId`

**Business Logic:**
1. Validate petId, email, and password.
2. Query User by email and verify the password; return an error if authentication fails.
3. Query OwnedPet by petId; return an error if the pet does not exist or does not belong to the user.
4. Delete the pet from Pet by petId. The associated OwnedPet record is automatically deleted through ON DELETE CASCADE, 
while related PetCareAppointment records are preserved with their petId set to NULL through ON DELETE SET NULL.
5. If any deletion fails, roll back the transaction and return an error.
6. If successful, commit the transaction and return a success response.

**Request Format:**
```http
DELETE /api/users/pets/{petId}
Content-Type: application/json
```

```json
{
  "email": "string",
  "password": "string"
}
```

**Parameter Validation:**
- `petId`: Required path parameter, positive integer.
- `email`: Required, non-empty string, valid email format, max 255 characters.
- `password`: Required, non-empty string.

**Response Format (200 OK):**
```json
{
  "success": true,
  "msg": "Owned pet deleted successfully",
  "data": null
}
```

**Failure Responses:**

400 Bad Request (Invalid or missing parameters)
```json
{
  "success": false,
  "msg": "Invalid input format",
  "data": null
}
```

401 Unauthorized (User not found or incorrect password)
```json
{
  "success": false,
  "msg": "Invalid email or password",
  "data": null
}
```

404 Not Found (Pet does not exist or does not belong to the user)
```json
{
  "success": false,
  "msg": "Owned pet not found",
  "data": null
}
```

409 Conflict (Pet is referenced by other records)
```json
{
  "success": false,
  "msg": "Pet cannot be deleted because it is referenced by other records",
  "data": null
}
```

500 Internal Server Error (Database or server error)
```json
{
  "success": false,
  "msg": "Internal server error",
  "data": null
}
```

---
## Note:
- Postal code and province validation is outside the scope of this specification. 
All provided postal code and province combinations are assumed to be valid and consistent.
- ShelteredPet and OwnedPet records are assumed to have distinct petIds. 
Therefore, deleting an OwnedPet will not affect any ShelteredPet records.

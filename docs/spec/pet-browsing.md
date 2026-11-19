# Sheltered Pets Browsing

## 1. Business Requirements

- Users can browse sheltered pets and view their basic information.
- Users can filter sheltered pets based on attributes from ShelteredPet, 
    - Users can add or remove individual filtering conditions.
    - Each condition specifies an attribute, an operator, and a value.
    - Users can select AND or OR from a dropdown to combine conditions.
    (See the API specifications below for the detailed filtering format.)
- Users can select which attributes to display in the results (Projection).
- Users can view the detailed information of each sheltered pet, 
including its attributes and the information of its associated shelter (Join).

- Users can browse a list of shelters, view their information, 
and see the number of sheltered pets at each shelter (Aggregation with GROUP BY).
- Users can filter shelters that have at least a specified number of pets of a selected species (Aggregation with HAVING).
- Users can also filter shelters that offer all selected services (Division).
- Optional: Users can select a shelter to view all sheltered pets associated with it.

- Users can browse a list of species and view their attributes, 
along with the average number of sheltered pets per shelter for each species (Nested Aggregation with GROUP BY).

- **Note:**
- Sheltered Pets Browsing is read-only. Users cannot add, update, or delete sheltered pets.
- Selection, Projection, Aggregation, and Division are implemented as separate SQL queries.

## 2. API Specifications

### 2.1 Get Sheltered Pets

`POST /api/shelter-pets`

**Business Logic:**

1. Validate the Selection and Projection parameters.
2. Execute a Selection query to retrieve the pet IDs matching the provided conditions and AND/OR clauses.
3. Execute a separate Projection query to retrieve the selected attributes of the matching pets.
4. Return the matching sheltered pets. If no pets are found, return an empty array.

**Notes:**
- Use dropdown menus for AND/OR clauses, and prefer dropdown menus for filter attributes, operators, and values where applicable.
- When the operator is `=`, exact matching is used for all attributes except `name`, 
which uses SQL `LIKE` for case-insensitive partial matching.
- The returned attributes depend on `columns`. `petId` is always included in the API response, even if the user does not select it.
- The GUI only displays the attributes selected by the user. If `petId` is not selected, it is not displayed.
- If `columns` is empty, only `petId` is returned in the API response.
- If no pets match, return `"pets": []`.

**Request Format:**
```http
POST /api/shelter-pets
Content-Type: application/json
```

```json
{
  "filters": [
    {"attribute": "species", "operator": "=", "value": "Dog"},
    {"clause": "AND", "attribute": "sex", "operator": "=", "value": "Male"},
    {"clause": "AND", "attribute": "birthDate", "operator": ">=", "value": "2022-01-01"},
    {"clause": "OR", "attribute": "species", "operator": "=", "value": "Cat"}
  ],
  "columns": ["petId", "name", "species", "sex", "birthDate", "adoptionStatus", "shelterName"]
}
```

**Parameter Validation:**

1. `filters` is an array of filtering conditions. Each condition specifies an `attribute`, an `operator`, and a `value`.
2. The first condition does not require a `clause`. Each subsequent condition must specify `clause` as `"AND"` or `"OR"`, selected through a dropdown.
3. Conditions are evaluated using SQL operator precedence (`AND` before `OR`). To omit filtering, use `"filters": []`.
4. `columns` is an array of attributes selected for display. It may include `petId`, but `petId` is always returned by the API regardless of selection.
5. Both `filters` and `columns` are required arrays. Empty arrays are allowed. 
Missing fields, invalid types, unsupported attributes, operators, clauses, or values return `400 Bad Request`.

The example represents:
```text
(((species = 'Dog' AND sex = 'Male') AND birthDate >= DATE '2022-01-01') OR species = 'Cat')
```

**Supported Attributes:**

| Attribute        | Type   | Supported Operators       | Value / Validation                               |
|------------------|--------|---------------------------|--------------------------------------------------|
| `petId`          | Number | `=`, `>`, `<`, `>=`, `<=` | Positive integer                                 |
| `name`           | String | `=`                       | String (keyword)                                 |
| `species`        | String | `=`                       | Valid species                                    |
| `sex`            | String | `=`                       | `Male`, `Female`, `Unknown`                      |
| `birthDate`      | Date   | `=`, `>`, `<`, `>=`, `<=` | `YYYY-MM-DD`                                     |
| `intakeDate`     | Date   | `=`, `>`, `<`, `>=`, `<=` | `YYYY-MM-DD`                                     |
| `intakeType`     | String | `=`                       | `Stray`, `Surrender`, `Rescue`                   |
| `adoptionStatus` | String | `=`                       | `Available`, `Pending`, `Adopted`, `Unavailable` |
| `shelterName`    | String | `=`                       | Valid shelter name                               |

**Response Format (200 OK):**

```json
{
  "success": true,
  "msg": "Sheltered pets retrieved successfully",
  "data": {
    "pets": [
      {
        "petId": "number",
        "name": "string | null",
        "species": "string",
        "sex": "Male | Female | Unknown",
        "birthDate": "YYYY-MM-DD | null",
        "intakeDate": "YYYY-MM-DD | null",
        "intakeType": "Stray | Surrender | Rescue",
        "adoptionStatus": "Available | Pending | Adopted | Unavailable",
        "shelterName": "string"
      }
    ]
  }
}

```

**Failure Responses:**

400 Bad Request (Invalid filter format or unsupported column attribute)

```json
{
  "success": false,
  "msg": "Invalid input format",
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

### 2.2 Get Sheltered Pet Details

`GET /api/shelter-pets/:petId`

**Business Logic:**

1. Validate `petId`.
2. Find the sheltered pet by `petId`.
3. Retrieve all pet attributes and the associated shelter information.
4. Return the pet details.

**Request Format:**

```http
GET /api/shelter-pets/{petId}
```

**Parameter Validation:**

- `petId`: Required path parameter, positive integer.

**Response Format (200 OK):**

```json
{
  "success": true,
  "msg": "Sheltered pet details retrieved successfully",
  "data": {
    "pet": {
      "petId": "number",
      "name": "string | null",
      "species": "string",
      "sex": "Male | Female | Unknown",
      "birthDate": "YYYY-MM-DD | null",
      "intakeDate": "YYYY-MM-DD | null",
      "intakeType": "Stray | Surrender | Rescue",
      "adoptionStatus": "Available | Pending | Adopted | Unavailable",
      "shelterName": "string"
    },
    "shelter": {
      "name": "string",
      "houseNumber": "string",
      "street": "string",
      "city": "string",
      "postalCode": "string",
      "phone": "string",
      "province": "string"
    }
  }
}
```

**Failure Responses:**

400 Bad Request (Invalid `petId`)

```json
{
  "success": false,
  "msg": "Invalid pet ID",
  "data": null
}
```

404 Not Found (Sheltered pet not found)

```json
{
  "success": false,
  "msg": "Sheltered pet not found",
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

### 2.3 Get All Shelters

`GET /api/shelters`

**Business Logic:**

1. Retrieve all shelters and their information.
2. If `species` is provided, execute an independent aggregation query using `GROUP BY` and `HAVING` to find shelters with at least `minCount` sheltered pets of the selected species.
3. If `services` is provided, execute an independent relational division query (`NOT EXISTS`) to find shelters that offer **all** specified services.
4. If both filters are provided, execute both queries independently and return the intersection of their results.
5. Skip any filtering query whose corresponding parameter is not provided.
6. Retrieve the matching shelters and count their sheltered pets using `GROUP BY` and `COUNT`.
7. Return the matching shelters information with their corresponding pet counts.

**Request Format:**

```http
GET /api/shelters
GET /api/shelters?species=Cat&minCount=1
GET /api/shelters?services=Pet Adoption,Pet Care Service
GET /api/shelters?species=Cat&minCount=1&services=Pet Adoption,Pet Care Service
```

**Parameter Validation:**
- `species`: Optional. Must be an existing species in the database.
- `minCount`: Optional, positive integer. Defaults to `1` when `species` is provided. Cannot be specified without `species`.
- `services`: Optional, comma-separated list of service names. All specified services must exist in the database. Valid services include:
  - Pet Adoption
  - Shelter Visit
  - Pet Care Service
  - Lost Pet Reclaim
  - Pet Surrender/rehoming
- If `species` is omitted, skip the HAVING query.
- If `services` is omitted, skip the Division query.
- If both are omitted, return all shelters.

**Response Format (200 OK):**

```json
{
  "success": true,
  "msg": "Shelters retrieved successfully",
  "data": {
    "shelters": [
      {
        "name": "string",
        "houseNumber": "string",
        "street": "string",
        "city": "string",
        "postalCode": "string",
        "phone": "string",
        "petCount": "number",
        "province": "string"
      }
    ]
  }
}
```

If no shelters match, return `"shelters": []`. Shelters with no sheltered pets have `"petCount": 0`.

`petCount` represents the total number of sheltered pets at each shelter, regardless of the selected species.

**Failure Responses:**

400 Bad Request (Invalid species, minCount, services, or input format)

```json
{
  "success": false,
  "msg": "Invalid filter parameters",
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

### 2.4 Get All Species

`GET /api/species`

**Business Logic:**

1. Retrieve all species and their attributes (`species`, `animalClass`, and `dietType`).
2. Calculate the number of sheltered pets of each species at each shelter using `GROUP BY` and `COUNT`, 
including shelters with zero pets of that species.
3. Calculate the average number of sheltered pets per shelter for each species using nested aggregation (`AVG` with `GROUP BY`).
4. Return all species with their attributes and corresponding `shelter_avg_count`.

**Request Format:**

```http
GET /api/species
```

**Parameter Validation:**

No parameters required.

**Response Format (200 OK):**

```json
{
  "success": true,
  "msg": "Species retrieved successfully",
  "data": {
    "species": [
      {
        "species": "string",
        "animalClass": "Mammal | Bird | Reptile | Amphibian | Fish",
        "dietType": "Carnivore | Herbivore | Omnivore",
        "shelter_avg_count": "number"
      }
    ]
  }
}
```

`shelter_avg_count` represents the average number of sheltered pets of the given species across all shelters, 
including shelters with zero pets of that species. The result is rounded to two decimal places. If no shelters exist, `shelter_avg_count` is `0`.

If no species exist, return `"species": []`.

**Failure Responses:**

500 Internal Server Error (Database or server error)

```json
{
  "success": false,
  "msg": "Internal server error",
  "data": null
}
```
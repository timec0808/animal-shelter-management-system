// Check whether a value is a non-empty string within the specified length.
function validString(value, maxLength = Infinity) {
    return typeof value === 'string' &&
        value.trim().length > 0 &&
        value.length <= maxLength;
}

// Check whether a value is a valid email address.
function validEmail(value) {
    return validString(value, 255) &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// Check whether a value is a valid date in YYYY-MM-DD format.
function validDate(value) {
    if (typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

// Check whether a value represents a positive safe integer.
function validPositiveInteger(value) {
    return /^[1-9]\d*$/.test(String(value)) &&
        Number.isSafeInteger(Number(value));
}

// Validate object fields against the given rules, required fields, and nullable fields.
function validFields(data, rules, required = [], nullable = []) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return false;
    }

    if (required.some(key => !Object.hasOwn(data, key))) {
        return false;
    }

    return Object.entries(data).every(([key, value]) =>
        Object.hasOwn(rules, key) &&
        // call the corresponding validation function for the field if it's not null, otherwise check if it's nullable
        (value === null ? nullable.includes(key) : rules[key](value))
    );
}

module.exports = {
    validString,
    validEmail,
    validDate,
    validPositiveInteger,
    validFields
};
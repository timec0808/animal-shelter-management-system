/*
 * These functions below are for various webpage functionalities. 
 * Each function serves to process data on the frontend:
 *      - Before sending requests to the backend.
 *      - After receiving responses from the backend.
 * 
 * To tailor them to your specific needs,
 * adjust or expand these functions to match both your 
 *   backend endpoints 
 * and 
 *   HTML structure.
 * 
 */

document.addEventListener('DOMContentLoaded', () => {
    const speciesSelect = document.getElementById('shelterSpeciesFilter');
    const minCountInput = document.getElementById('shelterMinCountInput');
    const servicesGroup = document.getElementById('shelterServicesGroup');
    const applyBtn = document.getElementById('applyShelterFilters');
    const resetBtn = document.getElementById('resetShelterFilters');
    const countBadge = document.getElementById('shelterCountBadge');
    const sheltersTableBody = document.getElementById('sheltersTableBody');

    const speciesCountBadge = document.getElementById('speciesCountBadge');
    const speciesTableBody = document.getElementById('speciesTableBody');

    // Populate the Species dropdown from GET /api/species
    async function loadSpeciesOptions() {
        try {
            const res = await fetch('/api/species');
            const result = await res.json();

            if (!res.ok || !result.success) {
                throw new Error(result.msg || 'Failed to load species');
            }

            renderSpeciesTable(result.data.species || []);

            speciesSelect.innerHTML = '<option value="">Select species...</option>';
            result.data.species.forEach(item => {
                const option = document.createElement('option');
                option.value = item.species;
                option.textContent = item.species;
                speciesSelect.appendChild(option);
            });
        } catch (err) {
            console.error('Error loading species dropdown:', err);
        }
    }

    // Fetch shelters from GET /api/shelters using active filters
    async function fetchAndRenderShelters() {
        const params = new URLSearchParams();

        const species = speciesSelect.value;
        const minCountRaw = minCountInput.value.trim();

        // Only send species and minCount when a specific species is selected
        if (species) {
            params.append('species', species);
            if (minCountRaw !== '') {
                const parsedMin = Number(minCountRaw);
                if (!Number.isInteger(parsedMin) || parsedMin <= 0) {
                    alert('Min Pets of Species must be a positive integer.');
                    return;
                }
                params.append('minCount', parsedMin);
            }
        }

        // Collect all checked service values for relational division
        const selectedServices = Array.from(
            servicesGroup.querySelectorAll('input[type="checkbox"]:checked')
        ).map(cb => cb.value);

        if (selectedServices.length > 0) {
            params.append('services', selectedServices.join(','));
        }

        const queryString = params.toString();
        const url = queryString ? `/api/shelters?${queryString}` : '/api/shelters';

        try {
            const res = await fetch(url);
            const result = await res.json();

            if (!res.ok || !result.success) {
                alert(result.msg || 'Failed to fetch shelters.');
                return;
            }

            renderSheltersTable(result.data.shelters);
        } catch (err) {
            console.error('Error fetching shelters:', err);
            alert('Network error while loading shelters.');
        }
    }

    // Render rows into #sheltersTableBody and update #shelterCountBadge
    function renderSheltersTable(shelters) {
        const label = shelters.length === 1 ? '1 record' : `${shelters.length} records`;
        countBadge.textContent = label;
        sheltersTableBody.innerHTML = '';

        if (shelters.length === 0) {
            sheltersTableBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center;">No shelters found.</td>
                </tr>
            `;
            return;
        }

        shelters.forEach(shelter => {
            const tr = document.createElement('tr');
            const fullAddress = `${shelter.houseNumber} ${shelter.street}`;

            tr.innerHTML = `
                <td>${escapeHtml(shelter.name)}</td>
                <td>${escapeHtml(fullAddress)}</td>
                <td>${escapeHtml(shelter.city)}</td>
                <td>${escapeHtml(shelter.province)}</td>
                <td>${escapeHtml(shelter.postalCode)}</td>
                <td>${escapeHtml(shelter.phone)}</td>
                <td>${shelter.petCount}</td>
            `;
            sheltersTableBody.appendChild(tr);
        });
    }

    function escapeHtml(val) {
        if (val === null || val === undefined || val === '') return '—';
        return String(val)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
    // Toggle #shelterMinCountInput based on whether a species is chosen
    speciesSelect.addEventListener('change', () => {
        const hasSpecies = Boolean(speciesSelect.value);
        minCountInput.disabled = !hasSpecies;
        if (!hasSpecies) {
            minCountInput.value = '';
        }
    });

    // Search button
    applyBtn.addEventListener('click', () => {
        fetchAndRenderShelters();
    });

    // Reset button
    resetBtn.addEventListener('click', () => {
        speciesSelect.value = '';
        minCountInput.value = '';
        minCountInput.disabled = true;
        servicesGroup.querySelectorAll('input[type="checkbox"]').forEach(cb => {
            cb.checked = false;
        });
        fetchAndRenderShelters();
    });

    // Initial load
    loadSpeciesOptions();
    fetchAndRenderShelters();
    // Refresh species data when the Species tab is clicked
    document.querySelector('[data-subview="species-subview"]')
        .addEventListener('click', () => {
            loadSpeciesOptions();
        });

    const PET_COLUMN_LABELS = {
        petId: 'Pet ID',
        name: 'Name',
        species: 'Species',
        sex: 'Sex',
        birthDate: 'Birth Date',
        intakeDate: 'Intake Date',
        intakeType: 'Intake Type',
        adoptionStatus: 'Adoption Status',
        shelterName: 'Shelter Name'
    };

    const ATTRIBUTE_OPERATORS = {
        petId: ['=', '>', '<', '>=', '<='],
        birthDate: ['=', '>', '<', '>=', '<='],
        intakeDate: ['=', '>', '<', '>=', '<='],
        name: ['='],
        species: ['='],
        sex: ['='],
        intakeType: ['='],
        adoptionStatus: ['='],
        shelterName: ['=']
    };

    const ATTRIBUTE_ENUM_OPTIONS = {
        sex: ['Male', 'Female', 'Unknown'],
        intakeType: ['Stray', 'Surrender', 'Rescue'],
        adoptionStatus: ['Available', 'Pending', 'Adopted', 'Unavailable']
    };

    const filterRowsContainer = document.getElementById('petFilterRows');
    const addFilterBtn = document.getElementById('addPetFilterRow');
    const applyFiltersBtn = document.getElementById('applyPetFilters');
    const resetFiltersBtn = document.getElementById('resetPetFilters');
    const petCountBadge = document.getElementById('petCountBadge');
    const columnsBtn = document.getElementById('petColumnsBtn');
    const columnsMenu = document.getElementById('petColumnsMenu');
    const tableHeadRow = document.getElementById('petsTableHead');
    const petTableBody = document.getElementById('petsTableBody');

    let cachedSpeciesNames = [];
    let cachedShelterNames = [];

    // Preload species & shelter names so those filter attributes use dropdowns
    async function preloadDropdownOptions() {
        try {
            const [speciesRes, sheltersRes] = await Promise.all([
                fetch('/api/species'),
                fetch('/api/shelters')
            ]);

            if (speciesRes.ok) {
                const speciesJson = await speciesRes.json();
                if (speciesJson.success && Array.isArray(speciesJson.data?.species)) {
                    cachedSpeciesNames = speciesJson.data.species
                        .map(s => s.species)
                        .filter(Boolean);
                }
            }

            if (sheltersRes.ok) {
                const sheltersJson = await sheltersRes.json();
                if (sheltersJson.success && Array.isArray(sheltersJson.data?.shelters)) {
                    cachedShelterNames = sheltersJson.data.shelters
                        .map(s => s.name)
                        .filter(Boolean);
                }
            }
        } catch (err) {
            console.error('Error preloading filter dropdown options:', err);
        }

        // Refresh the initial filter row so Species starts as a dropdown
        const firstRow = filterRowsContainer.querySelector('.filter-condition-row');
        if (firstRow) {
            updatePetConditionInputs(firstRow);
        }
    }

    // Dynamically change the available operators and value input for each attribute
    function updatePetConditionInputs(row) {
        const attribute = row.querySelector('.attr-select').value;
        const opSelect = row.querySelector('.op-select');
        const oldValInput = row.querySelector('.val-input');

        const allowedOps = ATTRIBUTE_OPERATORS[attribute] || ['='];
        opSelect.innerHTML = allowedOps
            .map(op => `<option value="${op}">${attribute === 'name' ? 'Contains' : op}</option>`)
            .join('');

        let newValInput;

        if (ATTRIBUTE_ENUM_OPTIONS[attribute]) {
            newValInput = document.createElement('select');
            newValInput.className = 'val-input';
            newValInput.innerHTML =
                '<option value="">Select value...</option>' +
                ATTRIBUTE_ENUM_OPTIONS[attribute]
                    .map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`)
                    .join('');
        } else if (attribute === 'species' && cachedSpeciesNames.length > 0) {
            newValInput = document.createElement('select');
            newValInput.className = 'val-input';
            newValInput.innerHTML =
                '<option value="">Select species...</option>' +
                cachedSpeciesNames
                    .map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`)
                    .join('');
        } else if (attribute === 'shelterName' && cachedShelterNames.length > 0) {
            newValInput = document.createElement('select');
            newValInput.className = 'val-input';
            newValInput.innerHTML =
                '<option value="">Select shelter...</option>' +
                cachedShelterNames
                    .map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`)
                    .join('');
        } else if (attribute === 'birthDate' || attribute === 'intakeDate') {
            newValInput = document.createElement('input');
            newValInput.type = 'date';
            newValInput.className = 'val-input';
        } else if (attribute === 'petId') {
            newValInput = document.createElement('input');
            newValInput.type = 'number';
            newValInput.min = '1';
            newValInput.step = '1';
            newValInput.className = 'val-input';
            newValInput.placeholder = 'Enter Pet ID...';
        } else {
            newValInput = document.createElement('input');
            newValInput.type = 'text';
            newValInput.className = 'val-input';
            newValInput.placeholder = 'Enter value...';
        }

        oldValInput.replaceWith(newValInput);
    }

    // Create a new filter condition row
    function createPetConditionRow(isFirstRow = false) {
        const row = document.createElement('div');
        row.className = 'filter-condition-row';

        const clauseHtml = isFirstRow
            ? '<span>Where</span>'
            : `<select class="clause-select">
                   <option value="AND">AND</option>
                   <option value="OR">OR</option>
               </select>`;

        const removeBtnHtml = isFirstRow
            ? ''
            : '<button type="button" class="remove-filter-btn" title="Remove condition">✕</button>';

        row.innerHTML = `
            ${clauseHtml}
            <select class="attr-select">
                <option value="species">Species</option>
                <option value="name">Name</option>
                <option value="petId">Pet ID</option>
                <option value="sex">Sex</option>
                <option value="birthDate">Birth Date</option>
                <option value="intakeDate">Intake Date</option>
                <option value="intakeType">Intake Type</option>
                <option value="adoptionStatus">Adoption Status</option>
                <option value="shelterName">Shelter Name</option>
            </select>
            <select class="op-select">
                <option value="=">=</option>
            </select>
            <input type="text" class="val-input" placeholder="Enter value...">
            ${removeBtnHtml}
        `;

        row.querySelector('.attr-select').addEventListener('change', () => {
            updatePetConditionInputs(row);
        });

        const removeBtn = row.querySelector('.remove-filter-btn');
        if (removeBtn) {
            removeBtn.addEventListener('click', () => row.remove());
        }

        updatePetConditionInputs(row);
        return row;
    }

    // Query POST /api/shelter-pets with Selection & Projection
    async function fetchAndRenderPets() {
        const rows = filterRowsContainer.querySelectorAll('.filter-condition-row');
        const filters = [];

        for (const row of rows) {
            const clauseSelect = row.querySelector('.clause-select');
            const attribute = row.querySelector('.attr-select').value;
            const operator = row.querySelector('.op-select').value;
            const valInput = row.querySelector('.val-input');
            const rawValue = valInput ? valInput.value.trim() : '';

            if (!rawValue) continue;

            let parsedValue = rawValue;
            if (attribute === 'petId') {
                const parsedId = Number(rawValue);
                if (!Number.isInteger(parsedId) || parsedId <= 0) {
                    alert('Pet ID must be a positive integer.');
                    valInput.focus();
                    return;
                }
                parsedValue = parsedId;
            } else if (
                (attribute === 'birthDate' || attribute === 'intakeDate') &&
                !/^\d{4}-\d{2}-\d{2}$/.test(rawValue)
            ) {
                alert('Dates must be in YYYY-MM-DD format.');
                valInput.focus();
                return;
            }

            const filterObj = {
                attribute,
                operator,
                value: parsedValue
            };

            // Index 0 must NOT include clause and the next items require AND/OR
            if (filters.length > 0) {
                filterObj.clause = clauseSelect ? clauseSelect.value : 'AND';
            }

            filters.push(filterObj);
        }

        const selectedColumns = Array.from(
            columnsMenu.querySelectorAll('input[type="checkbox"]:checked')
        ).map(cb => cb.value);

        try {
            const res = await fetch('/api/shelter-pets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    filters,
                    columns: selectedColumns
                })
            });

            const result = await res.json();
            if (!res.ok || !result.success) {
                alert(result.msg || 'Failed to fetch sheltered pets.');
                return;
            }

            renderPetsTable(result.data.pets || [], selectedColumns);
        } catch (err) {
            console.error('Error fetching sheltered pets:', err);
            alert('Network error while loading sheltered pets.');
        }
    }

    // Render projected columns and clickable rows into petsTable
    function renderPetsTable(pets, selectedColumns) {
        petCountBadge.textContent = pets.length === 1 ? '1 record' : `${pets.length} records`;
        tableHeadRow.innerHTML = '';
        petTableBody.innerHTML = '';

        // If user unchecked all columns, display nothing
        if (selectedColumns.length === 0) {
            petTableBody.innerHTML = `
                <tr>
                    <td style="text-align: center;">No columns selected.</td>
                </tr>
            `;
            return;
        }

        selectedColumns.forEach(col => {
            const th = document.createElement('th');
            th.textContent = PET_COLUMN_LABELS[col] || col;
            tableHeadRow.appendChild(th);
        });

        if (pets.length === 0) {
            petTableBody.innerHTML = `
                <tr>
                    <td colspan="${selectedColumns.length}" style="text-align: center;">
                        No sheltered pets found.
                    </td>
                </tr>
            `;
            return;
        }

        pets.forEach(pet => {
            const tr = document.createElement('tr');
            tr.style.cursor = 'pointer';

            selectedColumns.forEach(col => {
                const td = document.createElement('td');
                td.textContent = escapeHtml(pet[col]);
                tr.appendChild(td);
            });

            // Clicking a row fetches joined pet + shelter details
            tr.addEventListener('click', () => {
                if (pet.petId) {
                    togglePetDetailsRow(tr, pet.petId, selectedColumns.length);
                }
            });

            petTableBody.appendChild(tr);
        });
    }

    // Expand/collapse inline joined details
    async function togglePetDetailsRow(row, petId, colSpan) {
        const nextRow = row.nextElementSibling;
        if (nextRow && nextRow.classList.contains('pet-detail-row')) {
            nextRow.remove();
            return;
        }

        try {
            const res = await fetch(`/api/shelter-pets/${petId}`);
            const result = await res.json();

            if (!res.ok || !result.success) {
                alert(result.msg || 'Failed to load pet details.');
                return;
            }

            const pet = result.data.pet || {};
            const shelter = result.data.shelter || {};
            const addressParts = [
                [shelter.houseNumber, shelter.street].filter(Boolean).join(' '),
                shelter.city,
                shelter.province,
                shelter.postalCode
            ].filter(Boolean);

            const detailRow = document.createElement('tr');
            detailRow.className = 'pet-detail-row';
            detailRow.innerHTML = `
                <td colspan="${Math.max(colSpan, 1)}">
                    <div>
                        <strong>Pet Information</strong> —
                        ID: ${escapeHtml(pet.petId)} |
                        Name: ${escapeHtml(pet.name)} |
                        Species: ${escapeHtml(pet.species)} |
                        Sex: ${escapeHtml(pet.sex)} |
                        Birth Date: ${escapeHtml(pet.birthDate)} |
                        Intake: ${escapeHtml(pet.intakeDate)} (${escapeHtml(pet.intakeType)}) |
                        Status: ${escapeHtml(pet.adoptionStatus)}
                    </div>
                    <div style="margin-top: 6px;">
                        <strong>Associated Shelter</strong> —
                        Name: ${escapeHtml(shelter.name ?? pet.shelterName)} |
                        Address: ${escapeHtml(addressParts.join(', '))} |
                        Phone: ${escapeHtml(shelter.phone)}
                    </div>
                </td>
            `;

            row.insertAdjacentElement('afterend', detailRow);
        } catch (err) {
            console.error('Error fetching pet details:', err);
            alert('Network error while loading pet details.');
        }
    }

    // Bind initial condition row's attribute change listener
    const initialRow = filterRowsContainer.querySelector('.filter-condition-row');
    if (initialRow) {
        initialRow.querySelector('.attr-select').addEventListener('change', () => {
            updatePetConditionInputs(initialRow);
        });
    }

    // Add condition button
    addFilterBtn.addEventListener('click', () => {
        filterRowsContainer.appendChild(createPetConditionRow(false));
    });

    // Search button
    applyFiltersBtn.addEventListener('click', () => {
        fetchAndRenderPets();
    });

    // Reset Filters button
    resetFiltersBtn.addEventListener('click', () => {
        filterRowsContainer.innerHTML = '';
        filterRowsContainer.appendChild(createPetConditionRow(true));
        fetchAndRenderPets();
    });

    // Columns dropdown toggle & live projection re-fetch
    columnsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        columnsMenu.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
        if (!columnsMenu.contains(e.target) && e.target !== columnsBtn) {
            columnsMenu.classList.remove('open');
        }
    });

    columnsMenu.querySelectorAll('input[type="checkbox"]').forEach(cb => {
        cb.addEventListener('change', () => {
            fetchAndRenderPets();
        });
    });


    function renderSpeciesTable(speciesList) {
        speciesCountBadge.textContent =
            speciesList.length === 1 ? '1 record' : `${speciesList.length} records`;
        speciesTableBody.innerHTML = '';
    
        if (speciesList.length === 0) {
            speciesTableBody.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center;">No species found.</td>
                </tr>
            `;
            return;
        }
    
        speciesList.forEach(item => {
            const tr = document.createElement('tr');
            const avgPets =
                item.shelter_avg_count !== null && item.shelter_avg_count !== undefined
                    ? Number(item.shelter_avg_count).toFixed(2)
                    : '0.00';
    
            tr.innerHTML = `
                <td>${escapeHtml(item.species)}</td>
                <td>${escapeHtml(item.animalClass)}</td>
                <td>${escapeHtml(item.dietType)}</td>
                <td>${avgPets}</td>
            `;
            speciesTableBody.appendChild(tr);
        });
    }
    
    const USER_API = {
        profile: '/api/users/profile',   // GET (login/load), PUT (update)
        register: '/api/users/register', // POST
        pets: '/api/users/pets'          // GET, POST, PUT /:petId, DELETE /:petId
    };

    let authCredentials = null; // { email, password }

    const authSection = document.getElementById('auth-section');
    const profileSection = document.getElementById('profile-section');

    // Login inputs
    const loginEmailInput = document.getElementById('login-email');
    const loginPasswordInput = document.getElementById('login-password');
    const loginBtn = document.getElementById('login-btn');
    const loginError = document.getElementById('login-error');
    const logoutBtn = document.getElementById('logout-btn');

    // Register inputs
    const regEmailInput = document.getElementById('reg-email');
    const regPasswordInput = document.getElementById('reg-password');
    const regNameInput = document.getElementById('reg-name');
    const regPhoneInput = document.getElementById('reg-phone');
    const regHouseNumberInput = document.getElementById('reg-houseNumber');
    const regStreetInput = document.getElementById('reg-street');
    const regCityInput = document.getElementById('reg-city');
    const regPostalCodeInput = document.getElementById('reg-postalCode');
    const regProvinceInput = document.getElementById('reg-province');
    const regBtn = document.getElementById('reg-btn');
    const regError = document.getElementById('reg-error');

    // Profile edit inputs
    const displayEmailSpan = document.getElementById('display-email');
    const editNameInput = document.getElementById('edit-name');
    const editPhoneInput = document.getElementById('edit-phone');
    const editHouseNumberInput = document.getElementById('edit-houseNumber');
    const editStreetInput = document.getElementById('edit-street');
    const editCityInput = document.getElementById('edit-city');
    const editPostalCodeInput = document.getElementById('edit-postalCode');
    const editProvinceInput = document.getElementById('edit-province');
    const saveProfileBtn = document.getElementById('save-profile-btn');
    const profileMsg = document.getElementById('profile-msg');

    // Owned pets elements
    const petsListContainer = document.getElementById('pets-list');
    const newPetNameInput = document.getElementById('new-pet-name');
    const newPetSpeciesInput = document.getElementById('new-pet-species');
    const newPetSexSelect = document.getElementById('new-pet-sex');
    const newPetBirthDateInput = document.getElementById('new-pet-birthDate');
    const newPetLicenseIdInput = document.getElementById('new-pet-licenseId');
    const addPetBtn = document.getElementById('add-pet-btn');

    function populateProfileForm(user) {
        displayEmailSpan.textContent = user.email || authCredentials.email;
        editNameInput.value = user.name || '';
        editPhoneInput.value = user.phone || '';
        editHouseNumberInput.value = user.houseNumber || '';
        editStreetInput.value = user.street || '';
        editCityInput.value = user.city || '';
        editPostalCodeInput.value = user.postalCode || '';
        editProvinceInput.value = user.province || '';
    }

    function showProfileView(user) {
        authSection.style.display = 'none';
        profileSection.style.display = 'block';
        populateProfileForm(user);
        fetchAndRenderOwnedPets();
    }

    // Log In
    loginBtn.addEventListener('click', async () => {
        loginError.textContent = '';
        const email = loginEmailInput.value.trim();
        const password = loginPasswordInput.value;

        if (!email || !password) {
            loginError.textContent = 'Email and password are required.';
            return;
        }

        try {
            const params = new URLSearchParams({ email, password });
            const res = await fetch(`${USER_API.profile}?${params.toString()}`);
            const result = await res.json();

            if (!res.ok || !result.success) {
                loginError.textContent = result.msg || 'Invalid email or password.';
                return;
            }

            authCredentials = { email, password };
            const user = result.data?.user || result.data || {};
            showProfileView(user);
        } catch (err) {
            console.error('Login error:', err);
            loginError.textContent = 'Network error during login.';
        }
    });

    // Log Out
    logoutBtn.addEventListener('click', () => {
        authCredentials = null;

        // Clear inputs and user information
        authSection.querySelectorAll('input').forEach(input => {
            input.value = '';
        });

        profileSection.querySelectorAll('input').forEach(input => {
            input.value = '';
        });

        displayEmailSpan.textContent = '';
        petsListContainer.innerHTML = '';
        profileMsg.textContent = '';
        loginError.textContent = '';
        regError.textContent = '';
        newPetSexSelect.value = 'Male';

        // Return to login view
        profileSection.style.display = 'none';
        authSection.style.display = 'block';
    });

    // Register
    regBtn.addEventListener('click', async () => {
        regError.textContent = '';

        const payload = {
            email: regEmailInput.value.trim(),
            password: regPasswordInput.value,
            name: regNameInput.value.trim(),
            phone: regPhoneInput.value.trim(),
            houseNumber: regHouseNumberInput.value.trim(),
            street: regStreetInput.value.trim(),
            city: regCityInput.value.trim(),
            postalCode: regPostalCodeInput.value.trim(),
            province: regProvinceInput.value.trim()
        };

        if (Object.values(payload).some(val => !val)) {
            regError.textContent = 'All registration fields are required.';
            return;
        }

        try {
            const res = await fetch(USER_API.register, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const result = await res.json();

            if (!res.ok || !result.success) {
                regError.textContent = result.msg || 'Registration failed.';
                return;
            }

            authCredentials = { email: payload.email, password: payload.password };
            const user = result.data?.user || result.data || payload;
            showProfileView(user);
        } catch (err) {
            console.error('Registration error:', err);
            regError.textContent = 'Network error during registration.';
        }
    });

    // Save Profile Updates
    saveProfileBtn.addEventListener('click', async () => {
        if (!authCredentials) return;
        profileMsg.textContent = '';

        const payload = {
            email: authCredentials.email,
            password: authCredentials.password,
            name: editNameInput.value.trim(),
            phone: editPhoneInput.value.trim(),
            houseNumber: editHouseNumberInput.value.trim(),
            street: editStreetInput.value.trim(),
            city: editCityInput.value.trim(),
            postalCode: editPostalCodeInput.value.trim(),
            province: editProvinceInput.value.trim()
        };

        try {
            const res = await fetch(USER_API.profile, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const result = await res.json();

            if (!res.ok || !result.success) {
                profileMsg.style.color = 'red';
                profileMsg.textContent = result.msg || 'Failed to update profile.';
                return;
            }

            profileMsg.style.color = 'green';
            profileMsg.textContent = 'Profile saved!';
            const updatedUser = result.data?.user || result.data || payload;
            populateProfileForm(updatedUser);
        } catch (err) {
            console.error('Profile update error:', err);
            profileMsg.style.color = 'red';
            profileMsg.textContent = 'Network error while updating profile.';
        }
    });

    // Load Owned Pets
    async function fetchAndRenderOwnedPets() {
        if (!authCredentials) return;

        try {
            const params = new URLSearchParams(authCredentials);
            const res = await fetch(`${USER_API.pets}?${params.toString()}`);
            const result = await res.json();

            if (!res.ok || !result.success) {
                petsListContainer.innerHTML = `<p style="color: red;">${escapeHtml(result.msg || 'Failed to load pets.')}</p>`;
                return;
            }

            const pets = result.data?.pets || result.data || [];
            renderOwnedPetsList(pets);
        } catch (err) {
            console.error('Error fetching owned pets:', err);
            petsListContainer.innerHTML = '<p style="color: red;">Network error loading owned pets.</p>';
        }
    }

    // Render Owned Pets with Inline Edit & Delete
    function renderOwnedPetsList(pets) {
        petsListContainer.innerHTML = '';

        if (!Array.isArray(pets) || pets.length === 0) {
            petsListContainer.innerHTML = '<p>No owned pets yet.</p>';
            return;
        }

        const table = document.createElement('table');
        table.border = '1';
        table.innerHTML = `
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Species</th>
                    <th>Sex</th>
                    <th>Birth Date</th>
                    <th>License ID</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;
        const tbody = table.querySelector('tbody');

        pets.forEach(pet => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${escapeHtml(pet.petId)}</td>
                <td><input type="text" class="owned-pet-name" value="${pet.name ? escapeHtml(pet.name) : ''}" placeholder="Optional"></td>
                <td><input type="text" class="owned-pet-species" value="${escapeHtml(pet.species)}"></td>
                <td>
                    <select class="owned-pet-sex">
                        <option value="Male" ${pet.sex === 'Male' ? 'selected' : ''}>Male</option>
                        <option value="Female" ${pet.sex === 'Female' ? 'selected' : ''}>Female</option>
                        <option value="Unknown" ${pet.sex === 'Unknown' ? 'selected' : ''}>Unknown</option>
                    </select>
                </td>
                <td><input type="date" class="owned-pet-birthDate" value="${pet.birthDate || ''}"></td>
                <td><input type="text" class="owned-pet-licenseId" value="${pet.licenseId ? escapeHtml(pet.licenseId) : ''}" placeholder="Optional"></td>
                <td>
                    <button type="button" class="update-owned-pet-btn">Save</button>
                    <button type="button" class="delete-owned-pet-btn">Delete</button>
                </td>
            `;

            // PUT /api/users/pets/:petId
            tr.querySelector('.update-owned-pet-btn').addEventListener('click', async () => {
                const nameVal = tr.querySelector('.owned-pet-name').value.trim();
                const speciesVal = tr.querySelector('.owned-pet-species').value.trim();
                const sexVal = tr.querySelector('.owned-pet-sex').value;
                const birthDateVal = tr.querySelector('.owned-pet-birthDate').value;
                const licenseIdVal = tr.querySelector('.owned-pet-licenseId').value.trim();

                const body = {
                    email: authCredentials.email,
                    password: authCredentials.password,
                    name: nameVal === '' ? null : nameVal,
                    species: speciesVal,
                    sex: sexVal,
                    birthDate: birthDateVal === '' ? null : birthDateVal,
                    licenseId: licenseIdVal === '' ? null : licenseIdVal
                };

                try {
                    const res = await fetch(`${USER_API.pets}/${pet.petId}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(body)
                    });
                    const result = await res.json();

                    if (!res.ok || !result.success) {
                        alert(result.msg || 'Failed to update pet.');
                        return;
                    }
                    alert(result.msg || 'Pet updated successfully.');
                    fetchAndRenderOwnedPets();
                } catch (err) {
                    console.error('Error updating owned pet:', err);
                    alert('Network error while updating pet.');
                }
            });

            // DELETE /api/users/pets/:petId
            tr.querySelector('.delete-owned-pet-btn').addEventListener('click', async () => {
                if (!confirm(`Delete ${pet.name || 'this pet'}?`)) return;

                try {
                    const res = await fetch(`${USER_API.pets}/${pet.petId}`, {
                        method: 'DELETE',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            email: authCredentials.email,
                            password: authCredentials.password
                        })
                    });
                    const result = await res.json();

                    if (!res.ok || !result.success) {
                        alert(result.msg || 'Failed to delete pet.');
                        return;
                    }
                    alert(result.msg || 'Pet deleted successfully.');
                    fetchAndRenderOwnedPets();
                } catch (err) {
                    console.error('Error deleting owned pet:', err);
                    alert('Network error while deleting pet.');
                }
            });

            tbody.appendChild(tr);
        });

        petsListContainer.appendChild(table);
    }

    // Add New Owned Pet
    addPetBtn.addEventListener('click', async () => {
        if (!authCredentials) return;

        const nameVal = newPetNameInput.value.trim();
        const speciesVal = newPetSpeciesInput.value.trim();
        const sexVal = newPetSexSelect.value;
        const birthDateVal = newPetBirthDateInput.value;
        const licenseIdVal = newPetLicenseIdInput.value.trim();

        if (!speciesVal) {
            alert('Species is required.');
            newPetSpeciesInput.focus();
            return;
        }

        const payload = {
            email: authCredentials.email,
            password: authCredentials.password,
            species: speciesVal,
            sex: sexVal
        };

        if (nameVal !== '') {
            payload.name = nameVal;
        }

        if (birthDateVal !== '') {
            payload.birthDate = birthDateVal;
        }

        if (licenseIdVal !== '') {
            payload.licenseId = licenseIdVal;
        }

        try {
            const res = await fetch(USER_API.pets, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const result = await res.json();

            if (!res.ok || !result.success) {
                alert(result.msg || 'Failed to add pet.');
                return;
            }

            newPetNameInput.value = '';
            newPetSpeciesInput.value = '';
            newPetSexSelect.value = 'Male';
            newPetBirthDateInput.value = '';
            newPetLicenseIdInput.value = '';
            alert(result.msg || 'Pet added successfully.');
            fetchAndRenderOwnedPets();
        } catch (err) {
            console.error('Error adding owned pet:', err);
            alert('Network error while adding pet.');
        }
    });

    // Initial load
    preloadDropdownOptions();
    fetchAndRenderPets();
});
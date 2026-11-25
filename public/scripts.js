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
            .map(op => `<option value="${op}">${op}</option>`)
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

    // Initial load
    preloadDropdownOptions();
    fetchAndRenderPets();
});
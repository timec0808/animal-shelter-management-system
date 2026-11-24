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
    const tableBody = document.getElementById('sheltersTableBody');

    // Populate the Species dropdown from GET /api/species
    async function loadSpeciesOptions() {
        try {
            const res = await fetch('/api/species');
            const result = await res.json();

            if (!res.ok || !result.success) {
                throw new Error(result.msg || 'Failed to load species');
            }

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
        tableBody.innerHTML = '';

        if (shelters.length === 0) {
            tableBody.innerHTML = `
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
            tableBody.appendChild(tr);
        });
    }

    function escapeHtml(val) {
        if (val === null || val === undefined) return '';
        return String(val)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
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
});
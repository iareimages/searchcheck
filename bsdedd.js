// Global variables
let activeFilters = [];
let activeCard = null;
const resultsContainer = document.getElementById('resultsContainer');

function removeFilter(filterId) {
    const filterRow = document.getElementById(filterId);
    if (filterRow) {
        filterRow.remove();
    }

    // Ensure at least one filter remains
    const filtersContainer = document.getElementById('filtersContainer');
    if (filtersContainer.children.length === 0) {
        addFilter('student name');
    }
}

// Function to add a new filter row
function addFilter(defaultHeader = '') {
    const filtersContainer = document.getElementById('filtersContainer');
    const filterId = 'filter-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);

    const filterRow = document.createElement('div');
    filterRow.className = 'filter-row';
    filterRow.id = filterId;

    // Create dropdown
    const select = document.createElement('select');
    select.className = 'filter-select';

    // Populate dropdown with headers
    if (window.studentData && window.studentData.headers) {
        window.studentData.headers.forEach((header, index) => {
            // Skip "Sno."
            if (header.toLowerCase().trim() === 'sno.' || header.toLowerCase().trim() === 'sno') {
                return;
            }
            const option = document.createElement('option');
            option.value = index;
            option.textContent = header;
            if (defaultHeader && header.toLowerCase().includes(defaultHeader.toLowerCase())) {
                option.selected = true;
            }
            select.appendChild(option);
        });
    }

    // Create input
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'filter-input';
    input.placeholder = 'Type to search...';

    // Create remove button
    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-filter-btn';
    removeBtn.innerHTML = '&times;';
    removeBtn.onclick = () => removeFilter(filterId);

    filterRow.appendChild(select);
    filterRow.appendChild(input);
    filterRow.appendChild(removeBtn);

    filtersContainer.appendChild(filterRow);
}

// Function to initialize default filter
function initializeDefaultFilter() {
    const filtersContainer = document.getElementById('filtersContainer');
    if (filtersContainer && filtersContainer.children.length === 0) {
        addFilter('student name');
    }
}

// Function to populate search dropdown from headers (now initializes filters)
function populateSearchDropdown() {
    // Initialize the default filter when headers are loaded
    if (window.studentData && window.studentData.headers && window.studentData.headers.length > 0) {
        initializeDefaultFilter();
        console.log('Filters initialized with default Student Name filter');
    }

    // Setup Add Filter button
    const addFilterBtn = document.getElementById('addFilterBtn');
    if (addFilterBtn && !addFilterBtn.hasAttribute('data-initialized')) {
        addFilterBtn.addEventListener('click', () => addFilter());
        addFilterBtn.setAttribute('data-initialized', 'true');
    }
}

// Main search function
function findNames() {
    // Check if student data is loaded
    if (!window.studentData || !window.studentData.rows || window.studentData.rows.length === 0) {
        resultsContainer.innerHTML = `<p>Loading student data... Please try again in a moment.</p>`;
        return;
    }

    if (!window.studentData.headers || window.studentData.headers.length === 0) {
        resultsContainer.innerHTML = `<p>No search columns available.</p>`;
        return;
    }

    // Collect active filters
    activeFilters = [];
    const filterRows = document.querySelectorAll('.filter-row');
    filterRows.forEach(row => {
        const select = row.querySelector('select');
        const input = row.querySelector('input');
        if (select && input && input.value.trim() !== '') {
            activeFilters.push({
                columnIndex: parseInt(select.value),
                searchValue: input.value.trim()
            });
        }
    });

    if (activeFilters.length === 0) {
        resultsContainer.innerHTML = `<p>Please enter search criteria.</p>`;
        return;
    }

    resultsContainer.innerHTML = ''; // Clear previous results

    // Filter matching records - ALL filters must match (AND logic)
    const matchingRecords = window.studentData.rows.filter(row => {
        return activeFilters.every(filter => {
            const searchField = row[filter.columnIndex];
            if (searchField) {
                return searchField.toString().toLowerCase().includes(filter.searchValue.toLowerCase());
            }
            return false;
        });
    });

    if (matchingRecords.length > 0) {
        matchingRecords.forEach(row => {
            createStudentCard(row, resultsContainer);
        });
    } else {
        resultsContainer.innerHTML = `<p>No records found that match your filters.</p>`;
        console.log(`No matches found for filters:`, activeFilters);
    }
}

function createStudentCard(row, resultsContainer) {
    const resultCard = document.createElement('div');
    resultCard.className = 'result-card';

    // Find column indices
    const rollNumberIndex = window.studentData.headers.findIndex(h =>
        h.toLowerCase().trim() === 'roll no'
    );
    const nameIndex = window.studentData.headers.findIndex(h =>
        h.toLowerCase().includes('student') && h.toLowerCase().includes('name')
    );
    const branchIndex = window.studentData.headers.findIndex(h => h.toLowerCase().trim() === 'branch');
    const sectionIndex = window.studentData.headers.findIndex(h => h.toLowerCase().trim() === 'section');
    const yearIndex = window.studentData.headers.findIndex(h => h.toLowerCase().trim() === 'year');
    const dobIndex = window.studentData.headers.findIndex(h => h.toLowerCase().trim() === 'dob');

    const rollNumber = rollNumberIndex !== -1 ? row[rollNumberIndex] : '';
    const studentName = nameIndex !== -1 ? row[nameIndex] : '';

    const mainImage = document.createElement('img');
    mainImage.src = `https://iare-data.s3.ap-south-1.amazonaws.com/uploads/STUDENTS/${rollNumber}/${rollNumber}.jpg`;
    mainImage.alt = `${studentName}'s Photo`;
    mainImage.className = 'student-image';

    mainImage.onload = () => {
        resultCard.appendChild(mainImage);

        if (studentName) {
            const nameElement = document.createElement('p');
            nameElement.className = 'student-name';
            nameElement.textContent = studentName;
            resultCard.appendChild(nameElement);
        }

        // Create basic details container
        const basicDetailsContainer = document.createElement('div');
        basicDetailsContainer.className = 'details-container basic-details';

        let basicHTML = '';
        if (rollNumber) basicHTML += `<p><strong>Roll No:</strong> ${rollNumber}</p>`;
        if (studentName) basicHTML += `<p><strong>Student Name:</strong> ${studentName}</p>`;
        if (branchIndex !== -1 && row[branchIndex]) basicHTML += `<p><strong>Branch:</strong> ${row[branchIndex]}</p>`;
        if (sectionIndex !== -1 && row[sectionIndex]) basicHTML += `<p><strong>Section:</strong> ${row[sectionIndex]}</p>`;
        if (yearIndex !== -1 && row[yearIndex]) basicHTML += `<p><strong>Year:</strong> ${row[yearIndex]}</p>`;
        if (dobIndex !== -1 && row[dobIndex]) basicHTML += `<p><strong>DOB:</strong> ${row[dobIndex]}</p>`;
        basicDetailsContainer.innerHTML = basicHTML;

        // Create "More Info" button
        const moreInfoButton = document.createElement('button');
        moreInfoButton.className = 'get-info-button more-info-button';
        moreInfoButton.textContent = 'More Info';

        // Create complete details container
        const completeDetailsContainer = document.createElement('div');
        completeDetailsContainer.className = 'details-container complete-details';
        completeDetailsContainer.style.display = 'none';

        let completeHTML = '';
        window.studentData.headers.forEach((header, index) => {
            // Skip "Sno." and only show non-empty values
            if (header.toLowerCase().trim() === 'sno.' || header.toLowerCase().trim() === 'sno') {
                return;
            }
            if (row[index] !== null && row[index] !== undefined && row[index] !== '') {
                completeHTML += `<p><strong>${header}:</strong> ${row[index]}</p>`;
            }
        });
        completeDetailsContainer.innerHTML = completeHTML;

        // Create "Get Info" button
        const getInfoButton = document.createElement('button');
        getInfoButton.className = 'get-info-button';
        getInfoButton.textContent = 'Get Info';
        getInfoButton.style.display = 'none';

        const additionalImagesContainer = document.createElement('div');
        additionalImagesContainer.className = 'additional-images';

        // Card click - show basic details
        resultCard.onclick = () => {
            if (activeCard !== resultCard) {
                deactivateAllCards();
                basicDetailsContainer.style.display = 'block';
                moreInfoButton.style.display = 'block';
                activeCard = resultCard;
            }
        };

        // "More Info" button click
        moreInfoButton.onclick = (e) => {
            e.stopPropagation();
            basicDetailsContainer.style.display = 'none';
            moreInfoButton.style.display = 'none';
            completeDetailsContainer.style.display = 'block';
            getInfoButton.style.display = 'block';
        };

        // "Get Info" button click
        getInfoButton.onclick = (e) => {
            e.stopPropagation();
            if (typeof clicked === "function" && rollNumber) {
                clicked(rollNumber);
            }
            if (rollNumber) {
                preloadAdditionalImages(rollNumber).then(images => {
                    additionalImagesContainer.innerHTML = '';
                    images.forEach(img => {
                        additionalImagesContainer.appendChild(img);
                    });
                });
            }
            additionalImagesContainer.style.display = 'block';
        };

        resultCard.appendChild(basicDetailsContainer);
        resultCard.appendChild(moreInfoButton);
        resultCard.appendChild(completeDetailsContainer);
        resultCard.appendChild(getInfoButton);
        resultCard.appendChild(additionalImagesContainer);

        resultsContainer.appendChild(resultCard);
    };

    mainImage.onerror = () => {
        console.log(`Image for roll number ${rollNumber} not found.`);

        if (studentName) {
            const nameElement = document.createElement('p');
            nameElement.className = 'student-name';
            nameElement.textContent = studentName;
            nameElement.style.fontSize = '18px';
            nameElement.style.fontWeight = 'bold';
            nameElement.style.marginTop = '10px';
            resultCard.appendChild(nameElement);
        }

        // Create basic details container
        const basicDetailsContainer = document.createElement('div');
        basicDetailsContainer.className = 'details-container basic-details';
        basicDetailsContainer.style.display = 'block';

        let basicHTML = '';
        if (rollNumber) basicHTML += `<p><strong>Roll No:</strong> ${rollNumber}</p>`;
        if (studentName) basicHTML += `<p><strong>Student Name:</strong> ${studentName}</p>`;
        if (branchIndex !== -1 && row[branchIndex]) basicHTML += `<p><strong>Branch:</strong> ${row[branchIndex]}</p>`;
        if (sectionIndex !== -1 && row[sectionIndex]) basicHTML += `<p><strong>Section:</strong> ${row[sectionIndex]}</p>`;
        if (yearIndex !== -1 && row[yearIndex]) basicHTML += `<p><strong>Year:</strong> ${row[yearIndex]}</p>`;
        if (dobIndex !== -1 && row[dobIndex]) basicHTML += `<p><strong>DOB:</strong> ${row[dobIndex]}</p>`;
        basicDetailsContainer.innerHTML = basicHTML;

        // Create "More Info" button
        const moreInfoButton = document.createElement('button');
        moreInfoButton.className = 'get-info-button more-info-button';
        moreInfoButton.textContent = 'More Info';
        moreInfoButton.style.display = 'block';

        // Create complete details container
        const completeDetailsContainer = document.createElement('div');
        completeDetailsContainer.className = 'details-container complete-details';
        completeDetailsContainer.style.display = 'none';

        let completeHTML = '';
        window.studentData.headers.forEach((header, index) => {
            // Skip "Sno." and only show non-empty values
            if (header.toLowerCase().trim() === 'sno.' || header.toLowerCase().trim() === 'sno') {
                return;
            }
            if (row[index] !== null && row[index] !== undefined && row[index] !== '') {
                completeHTML += `<p><strong>${header}:</strong> ${row[index]}</p>`;
            }
        });
        completeDetailsContainer.innerHTML = completeHTML;

        // Create "Get Info" button
        const getInfoButton = document.createElement('button');
        getInfoButton.className = 'get-info-button';
        getInfoButton.textContent = 'Get Info';
        getInfoButton.style.display = 'none';

        const additionalImagesContainer = document.createElement('div');
        additionalImagesContainer.className = 'additional-images';

        // Card click
        resultCard.onclick = () => {
            if (activeCard !== resultCard) {
                deactivateAllCards();
                basicDetailsContainer.style.display = 'block';
                moreInfoButton.style.display = 'block';
                activeCard = resultCard;
            }
        };

        // "More Info" button click
        moreInfoButton.onclick = (e) => {
            e.stopPropagation();
            basicDetailsContainer.style.display = 'none';
            moreInfoButton.style.display = 'none';
            completeDetailsContainer.style.display = 'block';
            getInfoButton.style.display = 'block';
        };

        // "Get Info" button click
        getInfoButton.onclick = (e) => {
            e.stopPropagation();
            if (typeof clicked === "function" && rollNumber) {
                clicked(rollNumber);
            }
            if (rollNumber) {
                preloadAdditionalImages(rollNumber).then(images => {
                    additionalImagesContainer.innerHTML = '';
                    images.forEach(img => {
                        additionalImagesContainer.appendChild(img);
                    });
                });
            }
            additionalImagesContainer.style.display = 'block';
        };

        resultCard.appendChild(basicDetailsContainer);
        resultCard.appendChild(moreInfoButton);
        resultCard.appendChild(completeDetailsContainer);
        resultCard.appendChild(getInfoButton);
        resultCard.appendChild(additionalImagesContainer);
        resultsContainer.appendChild(resultCard);
    };
}

async function preloadAdditionalImages(rollNumber) {
    const certificates = ["SSC", "INTER", "Aadhar", "Caste", "Income", "Photo"];
    const imagePromises = certificates.map(cert => {
        const img = new Image();
        img.src = `https://iare-data.s3.ap-south-1.amazonaws.com/uploads/STUDENTS/${rollNumber}/DOCS/${rollNumber}_${cert}.jpg`;
        img.alt = `${cert} Certificate`;
        return new Promise(resolve => {
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
        });
    });

    const images = await Promise.all(imagePromises);
    return images.filter(img => img !== null);
}

function deactivateAllCards() {
    document.querySelectorAll('.result-card').forEach(card => {
        const basicDetails = card.querySelector('.basic-details');
        const completeDetails = card.querySelector('.complete-details');
        const moreInfoButton = card.querySelector('.more-info-button');
        const getInfoButton = card.querySelectorAll('.get-info-button')[1]; // Get the second button (not more-info-button)
        const additionalImages = card.querySelector('.additional-images');

        if (basicDetails) basicDetails.style.display = 'none';
        if (completeDetails) completeDetails.style.display = 'none';
        if (moreInfoButton) moreInfoButton.style.display = 'none';
        if (getInfoButton) getInfoButton.style.display = 'none';
        if (additionalImages) additionalImages.style.display = 'none';
    });
    activeCard = null;
}

let holdTimer;
const holdDuration = 5000; // 5 seconds in milliseconds

const johnSection = document.getElementById("johnSection");

function handleHoldTrigger() {
    // Redirect after hold
    window.location.href = "../pages/loginPage.html";
}

function startHoldTimer() {
    holdTimer = setTimeout(handleHoldTrigger, holdDuration);
}

function cancelHoldTimer() {
    clearTimeout(holdTimer);
}

// For mouse support
if (johnSection) {
    johnSection.addEventListener("mousedown", startHoldTimer);
    johnSection.addEventListener("mouseup", cancelHoldTimer);
    johnSection.addEventListener("mouseleave", cancelHoldTimer);

    // For touch support
    johnSection.addEventListener("touchstart", startHoldTimer);
    johnSection.addEventListener("touchend", cancelHoldTimer);
    johnSection.addEventListener("touchcancel", cancelHoldTimer);
}

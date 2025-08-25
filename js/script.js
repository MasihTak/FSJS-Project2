/*
 * FSJS project 2: List Filter and Pagination
 * Author: MasihTak
 * License: MIT
*/

/* jshint esversion: 6 */
"use strict";

// Global variables
const page = document.querySelector('.page');
const pageHeader = document.querySelector('.page-header');
const studentItems = document.querySelectorAll('.student-item');
let studentsPerPage = 10;


/*
* Show a specific page of student items.
* @param {NodeList} list - The list of student items.
* @param {number} page - The page number to display.
*/
const showPage = (list, page) => {
  let startIndex = ((page * studentsPerPage) - studentsPerPage);
  let endIndex = ((page * studentsPerPage));

  // Loop through all students and show only those whose index falls within the range for the current page; hide the rest
  for (let i = 0; i < list.length; i++) {
    list[i].style.display = (i >= startIndex && i < endIndex) ? "block" : "none";
  }
};

/*
* create pagination container
* @returns {HTMLElement} - The unordered list element for pagination links.
*/
const createPaginationContainer = () => {
  // Remove any existing pagination to prevent duplicates during re-renders (e.g., after search)
  const existing = document.querySelector('.pagination');
  if (existing) existing.remove();

  // Create the wrapper <div.pagination> that will contain the pagination <ul>
  const paginationDiv = document.createElement('div');
  paginationDiv.className = 'pagination';

  // Create and append the <ul> that will hold page links
  const paginationUl = document.createElement('ul');
  paginationDiv.appendChild(paginationUl);

  // Insert into the page and return the UL so callers can populate it
  page.appendChild(paginationDiv);
  return paginationUl;
};


/*
* build pagination links
* @param {HTMLElement} ul - The unordered list element to append links to.
* @param {number} totalPages - The total number of pages.
*/
const buildPageLinks = (ul, totalPages) => {
  // Use a DocumentFragment to batch DOM updates and minimize reflow/paint
  const fragment = document.createDocumentFragment();

  for (let i = 1; i <= totalPages; i++) {
    // Create list item and anchor for each page number
    const li = document.createElement('li');
    const a = document.createElement('a');
    // Use hash link for accessibility and deep-linking to page number
    a.href = `#${i}`;
    a.textContent = i;
    // Mark the first page as active by default
    if (i === 1) a.className = 'active';
    li.appendChild(a);
    fragment.appendChild(li);
  }

  // Append all links in one operation
  ul.appendChild(fragment);
};

/* Single delegated click handler for pagination */
const onPaginationClick = (list, ul) => (e) => {
  // Delegate: ignore clicks that aren't on <a> elements
  if (e.target.tagName !== 'A') return;
  e.preventDefault();

  // Parse the requested page number and render that page
  const pgNum = parseInt(e.target.textContent, 10);
  showPage(list, pgNum);

  // Update active state: remove previous and set on the clicked link
  const currentActive = ul.querySelector('a.active');
  if (currentActive) currentActive.classList.remove('active');
  e.target.classList.add('active');
};

/*
* Dynamically create and append the pagination links to the page
* @param {NodeList} list - The list of student items.
*/
const appendPageLinks = (list) => {
  // Calculate how many pages we need based on items per page
  const totalPages = Math.ceil(list.length / studentsPerPage);

  // Create/replace pagination container and build links
  const paginationUl = createPaginationContainer();
  buildPageLinks(paginationUl, totalPages);

  // Attach a single delegated listener for all links
  paginationUl.addEventListener('click', onPaginationClick(list, paginationUl));

  // Show the first page of students by default
  showPage(list, 1);
};

appendPageLinks(studentItems);

// Append search box to the page
function appendSearchBox() {
  let outputHTML = `<div class="student-search">
                      <input type="text" placeholder="Search for students..">
                      <button>Search</button>
                    </div>`;
  return outputHTML;
}

// Append searchBox to page header
pageHeader.insertAdjacentHTML('beforeend', appendSearchBox());

function searchStudents(searchTerm, list) {
  const filteredStudents = [];

  // Loop through all students and check if name includes search term
  for (let i = 0; i < list.length; i++) {
    const studentName = list[i].querySelector('h3').textContent.toLowerCase();
    if (studentName.includes(searchTerm.toLowerCase())) {
      filteredStudents.push(list[i]);
    }
  }

  return filteredStudents;
}

// Cleanup function to remove existing pagination and no results message
function cleanupPageElements() {
  const existingPagination = document.querySelector('.pagination');
  const existingNoResults = document.querySelector('.no-results');

  if (existingPagination) existingPagination.remove();
  if (existingNoResults) existingNoResults.remove();
}

// Display search results with pagination
function displaySearchResults(filteredStudents) {
  // Hide all students first
  for (let student of studentItems) {
    student.style.display = 'none';
  }

  cleanupPageElements();

  // Check if there are results
  if (filteredStudents.length === 0) {
    // Show "no results" message
    const noResultsDiv = document.createElement('div');
    noResultsDiv.className = 'no-results';
    noResultsDiv.innerHTML = '<p>No results found. Please try a different search term.</p>';
    page.appendChild(noResultsDiv);
  } else {
    // Show filtered results and create new pagination
    appendPageLinks(filteredStudents);
  }
}

// Handle search functionality
function handleSearch() {
  const searchInput = document.querySelector('.student-search input');
  const searchTerm = searchInput.value.trim();

  cleanupPageElements();

  if (searchTerm === '') {
    appendPageLinks(studentItems);
  } else {
    const filteredStudents = searchStudents(searchTerm, studentItems);
    displaySearchResults(filteredStudents);
  }
}

const searchInput = document.querySelector('.student-search input');
const searchButton = document.querySelector('.student-search button');

// Add click event listener to search button
searchButton.addEventListener('click', (e) => {
  e.preventDefault();
  handleSearch();
});

// Add keyup event listener to search input for real-time filtering
searchInput.addEventListener('keyup', (e) => {
  handleSearch();
});

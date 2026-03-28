// ===== State =====
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let pageSize = 10;
let sortField = null; // 'price' | 'title'
let sortOrder = null; // 'asc' | 'desc'

// ===== DOM Elements =====
const searchInput = document.getElementById("searchInput");
const pageSizeSelect = document.getElementById("pageSize");
const productBody = document.getElementById("productBody");
const paginationDiv = document.getElementById("pagination");

// ===== Fetch All Products =====
async function getAll() {
    try {
        const response = await fetch("https://api.escuelajs.co/api/v1/products");
        if (!response.ok) throw new Error("Lỗi khi tải dữ liệu");
        allProducts = await response.json();
        filteredProducts = [...allProducts];
        applyFilters();
    } catch (error) {
        productBody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:red;padding:20px;">
            ${error.message}</td></tr>`;
    }
}

// ===== Render Table =====
function renderTable() {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageData = filteredProducts.slice(start, end);

    if (pageData.length === 0) {
        productBody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:20px;">
            Không tìm thấy sản phẩm nào.</td></tr>`;
        paginationDiv.innerHTML = "";
        return;
    }

    productBody.innerHTML = pageData.map(p => {
        const imgSrc = (p.images && p.images.length > 0)
            ? p.images[0].replace(/[\[\]"]/g, '')
            : '';
        const categoryName = p.category ? p.category.name : "N/A";
        const description = p.description
            ? (p.description.length > 100 ? p.description.substring(0, 100) + "..." : p.description)
            : "";

        return `<tr>
            <td>${p.id}</td>
            <td><img src="${encodeURI(imgSrc)}" alt="${escapeHtml(p.title)}" onerror="this.src='https://placehold.co/100x100?text=No+Image'"></td>
            <td>${escapeHtml(p.title)}</td>
            <td>${p.price}</td>
            <td>${escapeHtml(categoryName)}</td>
            <td>${escapeHtml(description)}</td>
        </tr>`;
    }).join("");

    renderPagination();
}

// ===== Escape HTML to prevent XSS =====
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// ===== Pagination =====
function renderPagination() {
    const totalPages = Math.ceil(filteredProducts.length / pageSize);
    if (totalPages <= 1) {
        paginationDiv.innerHTML = "";
        return;
    }

    let html = "";

    html += `<button ${currentPage === 1 ? "disabled" : ""} onclick="goToPage(${currentPage - 1})">« Trước</button>`;

    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
    if (endPage - startPage < maxVisible - 1) {
        startPage = Math.max(1, endPage - maxVisible + 1);
    }

    if (startPage > 1) {
        html += `<button onclick="goToPage(1)">1</button>`;
        if (startPage > 2) html += `<span>...</span>`;
    }

    for (let i = startPage; i <= endPage; i++) {
        html += `<button class="${i === currentPage ? 'active-page' : ''}" onclick="goToPage(${i})">${i}</button>`;
    }

    if (endPage < totalPages) {
        if (endPage < totalPages - 1) html += `<span>...</span>`;
        html += `<button onclick="goToPage(${totalPages})">${totalPages}</button>`;
    }

    html += `<button ${currentPage === totalPages ? "disabled" : ""} onclick="goToPage(${currentPage + 1})">Sau »</button>`;
    html += `<span>Trang ${currentPage} / ${totalPages} (${filteredProducts.length} sản phẩm)</span>`;

    paginationDiv.innerHTML = html;
}

function goToPage(page) {
    const totalPages = Math.ceil(filteredProducts.length / pageSize);
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    renderTable();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// ===== Search =====
searchInput.addEventListener("input", function () {
    currentPage = 1;
    applyFilters();
});

// ===== Page Size =====
pageSizeSelect.addEventListener("change", function () {
    pageSize = parseInt(this.value);
    currentPage = 1;
    renderTable();
});

// ===== Sort =====
function setSort(field, order) {
    sortField = field;
    sortOrder = order;
    updateSortButtons();
    applyFilters();
}

function updateSortButtons() {
    document.querySelectorAll(".sort-group button").forEach(btn => btn.classList.remove("active"));
    if (sortField && sortOrder) {
        const id = sortField === "price"
            ? (sortOrder === "asc" ? "sortPriceAsc" : "sortPriceDesc")
            : (sortOrder === "asc" ? "sortNameAsc" : "sortNameDesc");
        document.getElementById(id).classList.add("active");
    }
}

// ===== Apply All Filters =====
function applyFilters() {
    const keyword = searchInput.value.trim().toLowerCase();

    // Filter
    filteredProducts = allProducts.filter(p =>
        p.title.toLowerCase().includes(keyword)
    );

    // Sort
    if (sortField && sortOrder) {
        filteredProducts.sort((a, b) => {
            let valA, valB;
            if (sortField === "price") {
                valA = a.price;
                valB = b.price;
            } else {
                valA = a.title.toLowerCase();
                valB = b.title.toLowerCase();
            }

            if (valA < valB) return sortOrder === "asc" ? -1 : 1;
            if (valA > valB) return sortOrder === "asc" ? 1 : -1;
            return 0;
        });
    }

    renderTable();
}

// ===== Init =====
getAll();

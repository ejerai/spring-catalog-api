const API_URL = 'http://localhost:8080/api/products';
const tableBody = document.getElementById('productTableBody');
const productForm = document.getElementById('productForm');
const productIdInput = document.getElementById('productId');
const productNameInput = document.getElementById('productName');
const productPriceInput = document.getElementById('productPrice');
const productFormTitle = document.getElementById('productFormTitle');
const productSubmitButton = document.getElementById('productSubmitButton');
const cancelEditButton = document.getElementById('cancelEditButton');
let editingProductId = null;

// ===== Auth helper =====
function getToken() {
    const token = localStorage.getItem('jwtToken');
    if (!token) {
        window.location.replace('login.html');
    }
    return token;
}

function logout() {
    localStorage.removeItem('jwtToken');
    window.location.replace('login.html');
}

async function authFetch(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            ...(options.headers || {}),
            'Authorization': 'Bearer ' + getToken()
        }
    });
    if (response.status === 401) {
        localStorage.removeItem('jwtToken');
        window.location.replace('login.html');
        throw new Error('Sesi habis, silakan login kembali.');
    }
    return response;
}

// ===== Form =====
function resetProductForm() {
    productForm.reset();
    editingProductId = null;
    productIdInput.readOnly = false;
    productFormTitle.textContent = 'Tambah Produk';
    productSubmitButton.textContent = 'Simpan Produk';
    cancelEditButton.hidden = true;
}

function startEditingProduct(product) {
    editingProductId = product.id;
    productIdInput.value = product.id;
    productIdInput.readOnly = false;
    productNameInput.value = product.name;
    productPriceInput.value = product.price;
    productFormTitle.textContent = 'Edit Produk';
    productSubmitButton.textContent = 'Simpan Perubahan';
    cancelEditButton.hidden = false;
    productNameInput.focus();
}

// ===== Hapus produk =====
async function deleteProduct(product) {
    const confirmed = window.confirm(`Yakin ingin menghapus produk "${product.name}"?`);
    if (!confirmed) {
        return;
    }

    try {
        const response = await authFetch(`${API_URL}/${encodeURIComponent(product.id)}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        if (editingProductId === product.id) {
            resetProductForm();
        }

        alert(`Produk ${product.name} berhasil dihapus.`);
        await loadProducts();
    } catch (error) {
        alert(`Gagal menghapus produk: ${error.message}`);
    }
}

// ===== Muat produk =====
async function loadProducts() {
    try {
        const response = await authFetch(API_URL);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const products = await response.json();
        tableBody.replaceChildren();

        if (products.length === 0) {
            const row = tableBody.insertRow();
            const cell = row.insertCell();
            cell.colSpan = 4;
            cell.className = 'text-center text-muted';
            cell.textContent = 'Belum ada produk.';
            return;
        }

        products.forEach(product => {
            const row = tableBody.insertRow();
            row.insertCell().textContent = product.id;
            row.insertCell().textContent = product.name;
            row.insertCell().textContent = `Rp ${Number(product.price).toLocaleString('id-ID')}`;

            const actionsCell = row.insertCell();
            const editButton = document.createElement('button');
            editButton.type = 'button';
            editButton.className = 'btn btn-sm btn-outline-primary me-2';
            editButton.textContent = 'Edit';
            editButton.addEventListener('click', () => startEditingProduct(product));

            const deleteButton = document.createElement('button');
            deleteButton.type = 'button';
            deleteButton.className = 'btn btn-sm btn-outline-danger';
            deleteButton.textContent = 'Hapus';
            deleteButton.addEventListener('click', () => deleteProduct(product));

            actionsCell.append(editButton, deleteButton);
        });
    } catch (error) {
        alert(`Gagal memuat produk: ${error.message}`);
    }
}

// ===== Simpan / ubah produk =====
productForm.addEventListener('submit', async event => {
    event.preventDefault();

    const productData = {
        id: productIdInput.value.trim(),
        name: productNameInput.value.trim(),
        price: Number(productPriceInput.value)
    };
    const isEditing = editingProductId !== null;
    const url = isEditing
        ? `${API_URL}/${encodeURIComponent(editingProductId)}`
        : API_URL;

    try {
        const response = await authFetch(url, {
            method: isEditing ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });

        if (!response.ok) {
            if (response.status === 409) {
                throw new Error('ID produk sudah digunakan. Silakan pilih ID lain.');
            }
            throw new Error(`HTTP ${response.status}. Periksa data yang dikirim.`);
        }

        const savedProduct = await response.json();
        resetProductForm();
        alert(`Produk ${savedProduct.name} berhasil ${isEditing ? 'diperbarui' : 'disimpan'}.`);
        await loadProducts();
    } catch (error) {
        alert(`Gagal ${isEditing ? 'memperbarui' : 'menyimpan'} produk: ${error.message}`);
    }
});

cancelEditButton.addEventListener('click', resetProductForm);
document.getElementById('refreshButton').addEventListener('click', loadProducts);
loadProducts();
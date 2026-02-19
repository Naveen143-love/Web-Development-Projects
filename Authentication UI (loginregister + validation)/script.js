const products = [
    {id: 1, name: 'Wireless Headphones', category: 'electronics', price: 2999, rating: 4.5, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop', description: 'Premium wireless headphones with noise cancellation', reviews: [{user: 'John', rating: 5, comment: 'Amazing sound quality!'}]},
    {id: 2, name: 'Smart Watch', category: 'electronics', price: 8999, rating: 4.8, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop', description: 'Fitness tracking smartwatch with heart rate monitor', reviews: [{user: 'Sarah', rating: 5, comment: 'Best purchase ever!'}]},
    {id: 3, name: 'Laptop Stand', category: 'electronics', price: 1499, rating: 4.2, image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop', description: 'Ergonomic aluminum laptop stand', reviews: []},
    {id: 4, name: 'Cotton T-Shirt', category: 'fashion', price: 799, rating: 4.0, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=300&fit=crop', description: '100% organic cotton comfortable t-shirt', reviews: []},
    {id: 5, name: 'Running Shoes', category: 'fashion', price: 3499, rating: 4.7, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=300&fit=crop', description: 'Lightweight running shoes with cushioned sole', reviews: [{user: 'Mike', rating: 4, comment: 'Very comfortable'}]},
    {id: 6, name: 'Denim Jacket', category: 'fashion', price: 2499, rating: 4.3, image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=300&fit=crop', description: 'Classic denim jacket for all seasons', reviews: []},
    {id: 7, name: 'Coffee Maker', category: 'home', price: 4999, rating: 4.6, image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400&h=300&fit=crop', description: 'Programmable coffee maker with thermal carafe', reviews: []},
    {id: 8, name: 'Blender', category: 'home', price: 1999, rating: 4.4, image: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=400&h=300&fit=crop', description: 'High-speed blender for smoothies and more', reviews: []},
    {id: 9, name: 'Cookware Set', category: 'home', price: 5999, rating: 4.9, image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=300&fit=crop', description: 'Non-stick 10-piece cookware set', reviews: [{user: 'Emma', rating: 5, comment: 'Excellent quality!'}]},
    {id: 10, name: 'JavaScript Guide', category: 'books', price: 1299, rating: 4.8, image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=300&fit=crop', description: 'Complete guide to modern JavaScript', reviews: []},
    {id: 11, name: 'Python Cookbook', category: 'books', price: 1499, rating: 4.7, image: 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=400&h=300&fit=crop', description: 'Recipes for mastering Python', reviews: []},
    {id: 12, name: 'Design Patterns', category: 'books', price: 1699, rating: 4.5, image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=300&fit=crop', description: 'Essential design patterns for developers', reviews: []}
];

let state = {
    currentUser: null,
    cart: [],
    wishlist: [],
    orders: [],
    filteredProducts: [...products],
    darkMode: false
};

function loadFromStorage() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    const darkMode = localStorage.getItem('darkMode') === 'true';
    
    if (currentUser) {
        state.currentUser = currentUser;
        state.cart = JSON.parse(localStorage.getItem(`cart_${currentUser.email}`) || '[]');
        state.wishlist = JSON.parse(localStorage.getItem(`wishlist_${currentUser.email}`) || '[]');
        state.orders = JSON.parse(localStorage.getItem(`orders_${currentUser.email}`) || '[]');
    }
    
    state.darkMode = darkMode;
    if (darkMode) document.body.classList.add('dark-mode');
    
    return { users, currentUser };
}

function saveToStorage() {
    if (state.currentUser) {
        localStorage.setItem('currentUser', JSON.stringify(state.currentUser));
        localStorage.setItem(`cart_${state.currentUser.email}`, JSON.stringify(state.cart));
        localStorage.setItem(`wishlist_${state.currentUser.email}`, JSON.stringify(state.wishlist));
        localStorage.setItem(`orders_${state.currentUser.email}`, JSON.stringify(state.orders));
    }
}

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(password) {
    return password.length >= 6;
}

function register(name, email, password, confirmPassword) {
    if (!name || !email || !password) return { success: false, message: 'All fields required' };
    if (!validateEmail(email)) return { success: false, message: 'Invalid email' };
    if (!validatePassword(password)) return { success: false, message: 'Password must be 6+ characters' };
    if (password !== confirmPassword) return { success: false, message: 'Passwords do not match' };
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.email === email)) return { success: false, message: 'Email already exists' };
    
    const user = { name, email, password };
    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));
    
    return { success: true, user };
}

function login(email, password) {
    if (!email || !password) return { success: false, message: 'All fields required' };
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) return { success: false, message: 'Invalid credentials' };
    
    state.currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    state.cart = JSON.parse(localStorage.getItem(`cart_${user.email}`) || '[]');
    state.wishlist = JSON.parse(localStorage.getItem(`wishlist_${user.email}`) || '[]');
    state.orders = JSON.parse(localStorage.getItem(`orders_${user.email}`) || '[]');
    
    return { success: true, user };
}

function logout() {
    state.currentUser = null;
    state.cart = [];
    state.wishlist = [];
    state.orders = [];
    localStorage.removeItem('currentUser');
    document.getElementById('auth-section').classList.remove('hidden');
    document.getElementById('main-section').classList.add('hidden');
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existing = state.cart.find(item => item.id === productId);
    
    if (existing) {
        existing.quantity++;
    } else {
        state.cart.push({ ...product, quantity: 1 });
    }
    
    saveToStorage();
    updateCartCount();
    showNotification('Added to cart!');
}

function removeFromCart(productId) {
    state.cart = state.cart.filter(item => item.id !== productId);
    saveToStorage();
    updateCartCount();
    renderCart();
}

function updateQuantity(productId, delta) {
    const item = state.cart.find(item => item.id === productId);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveToStorage();
            renderCart();
        }
    }
}

function addToWishlist(productId) {
    const product = products.find(p => p.id === productId);
    if (!state.wishlist.find(item => item.id === productId)) {
        state.wishlist.push(product);
        saveToStorage();
        updateWishlistCount();
        showNotification('Added to wishlist!');
    }
}

function removeFromWishlist(productId) {
    state.wishlist = state.wishlist.filter(item => item.id !== productId);
    saveToStorage();
    updateWishlistCount();
    renderWishlist();
}

function checkout() {
    if (state.cart.length === 0) {
        showNotification('Cart is empty!');
        return;
    }
    
    const order = {
        id: Date.now(),
        date: new Date().toLocaleDateString(),
        items: [...state.cart],
        total: state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
        status: 'Delivered'
    };
    
    state.orders.push(order);
    state.cart = [];
    saveToStorage();
    updateCartCount();
    document.getElementById('cart-modal').classList.add('hidden');
    showNotification('Order placed successfully!');
}

function applyFilters() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    const selectedCategories = Array.from(document.querySelectorAll('.category-filter:checked')).map(cb => cb.value);
    const priceRange = document.querySelector('.price-filter:checked').value;
    const minRating = document.querySelector('.rating-filter:checked').value;
    
    state.filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm) || 
                            product.description.toLowerCase().includes(searchTerm);
        const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(product.category);
        
        let matchesPrice = true;
        if (priceRange === '0-1000') matchesPrice = product.price <= 1000;
        else if (priceRange === '1000-3000') matchesPrice = product.price > 1000 && product.price <= 3000;
        else if (priceRange === '3000+') matchesPrice = product.price > 3000;
        
        const matchesRating = minRating === 'all' || product.rating >= parseFloat(minRating);
        
        return matchesSearch && matchesCategory && matchesPrice && matchesRating;
    });
    
    renderProducts();
}

function sortProducts(sortBy) {
    if (sortBy === 'price-low') {
        state.filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
        state.filteredProducts.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
        state.filteredProducts.sort((a, b) => b.rating - a.rating);
    }
    renderProducts();
}

function clearFilters() {
    document.querySelectorAll('.category-filter').forEach(cb => cb.checked = false);
    document.querySelector('.price-filter[value="all"]').checked = true;
    document.querySelector('.rating-filter[value="all"]').checked = true;
    document.getElementById('search-input').value = '';
    document.getElementById('sort-select').value = 'default';
    applyFilters();
}

function renderProducts() {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = state.filteredProducts.map(product => `
        <div class="product-card" onclick="showProductDetail(${product.id})">
            <img src="${product.image}" alt="${product.name}" class="product-img">
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <div class="product-name">${product.name}</div>
                <div class="product-rating">${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5-Math.floor(product.rating))} ${product.rating}</div>
                <div class="product-price">₹${product.price}</div>
                <div class="product-actions" onclick="event.stopPropagation()">
                    <button class="btn btn-primary" onclick="addToCart(${product.id})">Add to Cart</button>
                    <button class="btn btn-secondary" onclick="addToWishlist(${product.id})">❤️</button>
                </div>
            </div>
        </div>
    `).join('');
}

function renderCart() {
    const container = document.getElementById('cart-items');
    const total = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    
    if (state.cart.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:2rem;">Your cart is empty</p>';
    } else {
        container.innerHTML = state.cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="item-info">
                    <div class="item-name">${item.name}</div>
                    <div class="item-price">₹${item.price}</div>
                    <div class="quantity-controls">
                        <button onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `).join('');
    }
    
    document.getElementById('cart-total').textContent = total.toFixed(2);
}

function renderWishlist() {
    const container = document.getElementById('wishlist-items');
    
    if (state.wishlist.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:2rem;">Your wishlist is empty</p>';
    } else {
        container.innerHTML = state.wishlist.map(item => `
            <div class="wishlist-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="item-info">
                    <div class="item-name">${item.name}</div>
                    <div class="item-price">₹${item.price}</div>
                </div>
                <button class="btn btn-primary" onclick="addToCart(${item.id})">Add to Cart</button>
                <button class="remove-btn" onclick="removeFromWishlist(${item.id})">Remove</button>
            </div>
        `).join('');
    }
}

function renderOrders() {
    const container = document.getElementById('orders-list');
    
    if (state.orders.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:2rem;">No orders yet</p>';
    } else {
        container.innerHTML = state.orders.map(order => `
            <div class="order-item">
                <div class="order-header">
                    <span>Order #${order.id}</span>
                    <span class="order-status">${order.status}</span>
                </div>
                <div>Date: ${order.date}</div>
                <div>Items: ${order.items.length}</div>
                <div style="font-weight:700;color:var(--primary)">Total: ₹${order.total.toFixed(2)}</div>
            </div>
        `).join('');
    }
}

function showProductDetail(productId) {
    const product = products.find(p => p.id === productId);
    const modal = document.getElementById('product-modal');
    const content = document.getElementById('product-detail-content');
    
    content.innerHTML = `
        <div class="detail-grid">
            <img src="${product.image}" alt="${product.name}" class="detail-img">
            <div>
                <div class="product-category">${product.category}</div>
                <h2>${product.name}</h2>
                <div class="product-rating">${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5-Math.floor(product.rating))} ${product.rating}</div>
                <div class="product-price">₹${product.price}</div>
                <p style="margin:1rem 0">${product.description}</p>
                <div style="display:flex;gap:1rem">
                    <button class="btn btn-primary" onclick="addToCart(${product.id})">Add to Cart</button>
                    <button class="btn btn-secondary" onclick="addToWishlist(${product.id})">Add to Wishlist</button>
                </div>
            </div>
        </div>
        <div class="reviews-section">
            <h3>Reviews</h3>
            ${product.reviews.length === 0 ? '<p>No reviews yet</p>' : product.reviews.map(review => `
                <div class="review-item">
                    <div class="review-header">
                        <strong>${review.user}</strong>
                        <span>${'★'.repeat(review.rating)}</span>
                    </div>
                    <p>${review.comment}</p>
                </div>
            `).join('')}
        </div>
    `;
    
    modal.classList.remove('hidden');
}

function updateCartCount() {
    document.getElementById('cart-count').textContent = state.cart.reduce((sum, item) => sum + item.quantity, 0);
}

function updateWishlistCount() {
    document.getElementById('wishlist-count').textContent = state.wishlist.length;
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = 'position:fixed;top:20px;right:20px;background:var(--success);color:white;padding:1rem 2rem;border-radius:8px;z-index:9999;animation:slideIn 0.3s';
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 2000);
}

document.addEventListener('DOMContentLoaded', () => {
    const { currentUser } = loadFromStorage();
    
    if (currentUser) {
        document.getElementById('auth-section').classList.add('hidden');
        document.getElementById('main-section').classList.remove('hidden');
        document.getElementById('user-name').textContent = currentUser.name;
        renderProducts();
        updateCartCount();
        updateWishlistCount();
    }
    
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(`${btn.dataset.tab}-form`).classList.add('active');
        });
    });
    
    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const result = login(email, password);
        
        if (result.success) {
            document.getElementById('auth-section').classList.add('hidden');
            document.getElementById('main-section').classList.remove('hidden');
            document.getElementById('user-name').textContent = result.user.name;
            renderProducts();
            updateCartCount();
            updateWishlistCount();
        } else {
            document.getElementById('login-error').textContent = result.message;
        }
    });
    
    document.getElementById('register-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const confirm = document.getElementById('reg-confirm').value;
        const result = register(name, email, password, confirm);
        
        if (result.success) {
            document.getElementById('reg-error').textContent = '';
            document.querySelector('.tab-btn[data-tab="login"]').click();
            showNotification('Registration successful! Please login.');
            document.getElementById('register-form').reset();
        } else {
            document.getElementById('reg-error').textContent = result.message;
        }
    });
    
    document.getElementById('logout-btn').addEventListener('click', logout);
    
    document.getElementById('cart-btn').addEventListener('click', () => {
        renderCart();
        document.getElementById('cart-modal').classList.remove('hidden');
    });
    
    document.getElementById('wishlist-btn').addEventListener('click', () => {
        renderWishlist();
        document.getElementById('wishlist-modal').classList.remove('hidden');
    });
    
    document.getElementById('orders-btn').addEventListener('click', () => {
        renderOrders();
        document.getElementById('orders-modal').classList.remove('hidden');
    });
    
    document.getElementById('checkout-btn').addEventListener('click', checkout);
    
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.closest('.modal').classList.add('hidden');
        });
    });
    
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.classList.add('hidden');
        });
    });
    
    document.getElementById('search-input').addEventListener('input', applyFilters);
    document.querySelectorAll('.category-filter, .price-filter, .rating-filter').forEach(filter => {
        filter.addEventListener('change', applyFilters);
    });
    document.getElementById('sort-select').addEventListener('change', (e) => sortProducts(e.target.value));
    document.getElementById('clear-filters').addEventListener('click', clearFilters);
    
    document.getElementById('theme-toggle').addEventListener('click', () => {
        state.darkMode = !state.darkMode;
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('darkMode', state.darkMode);
        document.getElementById('theme-toggle').textContent = state.darkMode ? '☀️' : '🌙';
    });
    
    if (state.darkMode) {
        document.getElementById('theme-toggle').textContent = '☀️';
    }
});

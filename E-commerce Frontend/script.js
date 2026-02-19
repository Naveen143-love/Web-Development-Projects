const products = [
    {id: 1, name: "iPhone 15 Pro", cat: "Phones", price: 82999, rating: 5, img: "https://images.unsplash.com/photo-1678652197831-2d180705cd2c?w=400"},
    {id: 2, name: "MacBook Pro M3", cat: "Laptops", price: 165999, rating: 5, img: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400"},
    {id: 3, name: "AirPods Pro", cat: "Audio", price: 20699, rating: 4, img: "https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400"},
    {id: 4, name: "Apple Watch Ultra", cat: "Wearables", price: 66299, rating: 5, img: "https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=400"},
    {id: 5, name: "Samsung Galaxy S24", cat: "Phones", price: 74699, rating: 4, img: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400"},
    {id: 6, name: "Dell XPS 15", cat: "Laptops", price: 132799, rating: 4, img: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=400"},
    {id: 7, name: "Sony WH-1000XM5", cat: "Audio", price: 33149, rating: 5, img: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400"},
    {id: 8, name: "Fitbit Charge 6", cat: "Wearables", price: 13199, rating: 4, img: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=400"},
    {id: 9, name: "Google Pixel 8", cat: "Phones", price: 58049, rating: 4, img: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400"},
    {id: 10, name: "HP Spectre x360", cat: "Laptops", price: 116149, rating: 4, img: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400"},
    {id: 11, name: "Bose QuietComfort", cat: "Audio", price: 28999, rating: 5, img: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400"},
    {id: 12, name: "Garmin Fenix 7", cat: "Wearables", price: 58049, rating: 5, img: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=400"}
];

let cart = JSON.parse(localStorage.getItem('techCart')) || [];
let favorites = JSON.parse(localStorage.getItem('techFav')) || [];
let filtered = [...products];

function render() {
    const grid = document.getElementById('products');
    grid.innerHTML = filtered.map(p => `
        <div class="card">
            <img src="${p.img}" class="card-img" alt="${p.name}">
            <div class="card-body">
                <div class="card-cat">${p.cat}</div>
                <div class="card-title">${p.name}</div>
                <div class="card-rating">${'★'.repeat(p.rating)}${'☆'.repeat(5-p.rating)}</div>
                <div class="card-footer">
                    <div class="card-price">₹${p.price.toLocaleString('en-IN')}</div>
                    <div class="card-actions">
                        <button class="btn-add" onclick="addCart(${p.id})"><i class="fas fa-plus"></i></button>
                        <button class="btn-fav ${isFav(p.id)?'active':''}" onclick="toggleFav(${p.id})"><i class="fas fa-star"></i></button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function addCart(id) {
    const product = products.find(p => p.id === id);
    const existing = cart.find(c => c.id === id);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({...product, qty: 1});
    }
    save();
    updateBadges();
    toast(`${product.name} added to cart!`);
}

function toggleFav(id) {
    const product = products.find(p => p.id === id);
    const idx = favorites.findIndex(f => f.id === id);
    if (idx > -1) {
        favorites.splice(idx, 1);
        toast(`${product.name} removed from favorites`);
    } else {
        favorites.push(product);
        toast(`${product.name} added to favorites!`);
    }
    save();
    updateBadges();
    render();
}

function isFav(id) {
    return favorites.some(f => f.id === id);
}

function showCart() {
    const drawer = document.getElementById('cartDrawer');
    const list = document.getElementById('cartList');
    
    if (cart.length === 0) {
        list.innerHTML = '<div class="empty">Your cart is empty</div>';
    } else {
        list.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.img}" alt="${item.name}">
                <div class="item-info">
                    <div class="item-name">${item.name}</div>
                    <div class="item-price">₹${item.price.toLocaleString('en-IN')}</div>
                    <div class="qty">
                        <button onclick="changeQty(${item.id},-1)">-</button>
                        <span>${item.qty}</span>
                        <button onclick="changeQty(${item.id},1)">+</button>
                    </div>
                </div>
                <button class="btn-remove" onclick="removeCart(${item.id})"><i class="fas fa-trash"></i></button>
            </div>
        `).join('');
    }
    
    updateTotal();
    drawer.classList.add('open');
}

function showFav() {
    const drawer = document.getElementById('favDrawer');
    const list = document.getElementById('favList');
    
    if (favorites.length === 0) {
        list.innerHTML = '<div class="empty">No favorites yet</div>';
    } else {
        list.innerHTML = favorites.map(item => `
            <div class="fav-item">
                <img src="${item.img}" alt="${item.name}">
                <div class="item-info">
                    <div class="item-name">${item.name}</div>
                    <div class="item-price">₹${item.price.toLocaleString('en-IN')}</div>
                </div>
                <button class="btn-remove" onclick="toggleFav(${item.id})"><i class="fas fa-times"></i></button>
            </div>
        `).join('');
    }
    
    drawer.classList.add('open');
}

function changeQty(id, change) {
    const item = cart.find(c => c.id === id);
    item.qty += change;
    if (item.qty <= 0) {
        removeCart(id);
    } else {
        save();
        showCart();
    }
}

function removeCart(id) {
    cart = cart.filter(c => c.id !== id);
    save();
    updateBadges();
    showCart();
}

function updateTotal() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    document.getElementById('totalPrice').textContent = `₹${total.toLocaleString('en-IN')}`;
}

function updateBadges() {
    document.getElementById('cartBadge').textContent = cart.reduce((sum, c) => sum + c.qty, 0);
    document.getElementById('favBadge').textContent = favorites.length;
}

function save() {
    localStorage.setItem('techCart', JSON.stringify(cart));
    localStorage.setItem('techFav', JSON.stringify(favorites));
}

function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2500);
}

function filterCat(cat) {
    filtered = cat === 'all' ? [...products] : products.filter(p => p.cat === cat);
    render();
}

function sortProducts(type) {
    if (type === 'low') filtered.sort((a, b) => a.price - b.price);
    else if (type === 'high') filtered.sort((a, b) => b.price - a.price);
    else if (type === 'rating') filtered.sort((a, b) => b.rating - a.rating);
    render();
}

document.getElementById('search').addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    filtered = products.filter(p => p.name.toLowerCase().includes(term));
    render();
});

document.getElementById('sortBy').addEventListener('change', (e) => {
    sortProducts(e.target.value);
});

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        filterCat(e.target.dataset.cat);
    });
});

document.getElementById('cartIcon').addEventListener('click', showCart);
document.getElementById('favIcon').addEventListener('click', showFav);

document.querySelectorAll('.close-drawer').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.drawer').forEach(d => d.classList.remove('open'));
    });
});

document.getElementById('checkout').addEventListener('click', () => {
    if (cart.length > 0) {
        toast('Checkout coming soon!');
    }
});

render();
updateBadges();

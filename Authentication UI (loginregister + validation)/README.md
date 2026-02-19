# ShopHub - E-Commerce Platform

A complete e-commerce mini project with authentication, shopping cart, filters, and more.

## Features

### 🔐 Authentication System
- User registration with validation
- Login/Logout functionality
- Email validation
- Password strength requirements (min 6 characters)
- Password confirmation matching
- Persistent login sessions

### 🛒 Shopping Cart
- Add/remove products
- Quantity management (increase/decrease)
- Real-time cart total calculation
- Cart badge counter
- Checkout functionality
- Cart persists in localStorage per user

### ❤️ Wishlist
- Save favorite products
- Move items from wishlist to cart
- Remove items from wishlist
- Wishlist badge counter
- Persists in localStorage per user

### 🔍 Filters & Search
- **Search**: Real-time product search by name/description
- **Category Filter**: Electronics, Fashion, Home & Kitchen, Books
- **Price Range Filter**: $0-50, $50-100, $100+
- **Rating Filter**: 4★ & above, 3★ & above
- **Sort Options**: Price (Low to High), Price (High to Low), Rating
- Clear all filters button

### 📦 Order History
- Track past orders
- View order details (items, total, date)
- Order status display
- Persists in localStorage per user

### 🎨 Dark Mode
- Toggle between light and dark themes
- Smooth transitions
- Preference saved in localStorage
- Modern color scheme

### 📱 Product Details
- Click any product to view details
- Product description
- Customer reviews and ratings
- Add to cart/wishlist from detail view

### 💾 LocalStorage Integration
- User accounts stored locally
- Cart data per user
- Wishlist per user
- Order history per user
- Theme preference
- Auto-login on page refresh

### 📱 Responsive Design
- Mobile-friendly layout
- Adaptive grid system
- Touch-friendly buttons
- Responsive navigation

## Technologies Used

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with CSS variables, flexbox, grid
- **JavaScript (ES6+)**: Vanilla JS with modern features
- **LocalStorage API**: Data persistence

## How to Use

1. Open `index.html` in your browser
2. Register a new account or use existing credentials
3. Browse products with filters and search
4. Add products to cart or wishlist
5. Manage cart quantities
6. Checkout to place orders
7. View order history
8. Toggle dark mode for comfortable viewing

## Project Structure

```
├── index.html      # Main HTML structure
├── styles.css      # All styling and themes
├── script.js       # Application logic
└── README.md       # Documentation
```

## Key Functions

### Authentication
- `register()` - Create new user account
- `login()` - Authenticate user
- `logout()` - End session
- `validateEmail()` - Email format validation
- `validatePassword()` - Password strength check

### Cart Management
- `addToCart()` - Add product to cart
- `removeFromCart()` - Remove product from cart
- `updateQuantity()` - Adjust item quantity
- `checkout()` - Process order

### Wishlist
- `addToWishlist()` - Save product to wishlist
- `removeFromWishlist()` - Remove from wishlist

### Filters & Search
- `applyFilters()` - Filter products by criteria
- `sortProducts()` - Sort by price/rating
- `clearFilters()` - Reset all filters

### UI Rendering
- `renderProducts()` - Display product grid
- `renderCart()` - Display cart items
- `renderWishlist()` - Display wishlist
- `renderOrders()` - Display order history
- `showProductDetail()` - Show product modal

## Future Enhancements

- Payment gateway integration
- Product image upload
- User profile management
- Product reviews submission
- Advanced search with autocomplete
- Product recommendations
- Discount codes/coupons
- Multiple shipping addresses
- Order tracking
- Email notifications

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

Free to use for learning and personal projects.

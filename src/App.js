import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

// Backend API Base URL - Update this after deployment
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function App() {
  const [currentView, setCurrentView] = useState('home');
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE}/restaurants`);
      setRestaurants(response.data.restaurants || []);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
      setMessage('Failed to load restaurants. Make sure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (msg, type = 'info') => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 5000);
  };

  return (
    <div className="App">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <h1 onClick={() => setCurrentView('home')} style={{cursor: 'pointer'}}>
            🍕 InstaBite.secv.shop
          </h1>
          <p>Food Delivery Platform - Order Direct from Restaurants</p>
        </div>
        
        <nav className="main-nav">
          <button 
            className={`nav-btn ${currentView === 'home' ? 'active' : ''}`}
            onClick={() => setCurrentView('home')}
          >
            🏠 Home
          </button>
          <button 
            className={`nav-btn ${currentView === 'restaurants' ? 'active' : ''}`}
            onClick={() => setCurrentView('restaurants')}
          >
            🍽️ Order Food
          </button>
          <button 
            className={`nav-btn ${currentView === 'restaurant-login' ? 'active' : ''}`}
            onClick={() => setCurrentView('restaurant-login')}
          >
            🔐 Restaurant Login
          </button>
          <button 
            className={`nav-btn ${currentView === 'restaurant-register' ? 'active' : ''}`}
            onClick={() => setCurrentView('restaurant-register')}
          >
            ➕ Add Restaurant
          </button>
        </nav>
      </header>

      {/* Message Alert */}
      {message && (
        <div className="message-alert">
          {message}
        </div>
      )}

      {/* Loading Spinner */}
      {loading && (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading...</p>
        </div>
      )}

      {/* Main Content */}
      <main className="main-content">
        {currentView === 'home' && (
          <HomeView onNavigate={setCurrentView} />
        )}
        
        {currentView === 'restaurants' && (
          <RestaurantListView 
            restaurants={restaurants} 
            onShowMessage={showMessage}
          />
        )}
        
        {currentView === 'restaurant-register' && (
          <RestaurantRegisterView 
            onShowMessage={showMessage}
            onLoginSuccess={() => setCurrentView('restaurant-dashboard')}
          />
        )}
        
        {currentView === 'restaurant-login' && (
          <RestaurantLoginView 
            onShowMessage={showMessage}
            onLoginSuccess={() => setCurrentView('restaurant-dashboard')}
          />
        )}
        
        {currentView === 'restaurant-dashboard' && (
          <RestaurantDashboardView 
            onShowMessage={showMessage}
            onLogout={() => setCurrentView('home')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>&copy; 2024 InstaBite.secv.shop - Food Delivery Platform</p>
        <p>Restaurants handle payments directly via UPI/QR codes</p>
      </footer>
    </div>
  );
}

// 🏠 HOME COMPONENT
function HomeView({ onNavigate }) {
  return (
    <div className="home-view">
      <section className="hero-section">
        <div className="hero-content">
          <h2>Welcome to InstaBite</h2>
          <p className="hero-subtitle">Order food directly from local restaurants</p>
          <p className="hero-description">
            InstaBite connects you directly with restaurants. 
            Browse menus, place orders, and pay restaurants directly via UPI/QR codes.
          </p>
          
          <div className="hero-actions">
            <button 
              className="btn-primary"
              onClick={() => onNavigate('restaurants')}
            >
              🍽️ Order Food Now
            </button>
            <button 
              className="btn-secondary"
              onClick={() => onNavigate('restaurant-register')}
            >
              🏪 Add Your Restaurant
            </button>
          </div>
        </div>
      </section>

      <section className="features-section">
        <h2>Why Choose InstaBite?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">👤</div>
            <h3>For Customers</h3>
            <ul>
              <li>Browse local restaurants</li>
              <li>Order food online</li>
              <li>Pay directly via UPI/QR</li>
              <li>Download digital bills</li>
              <li>Track order status</li>
            </ul>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🏪</div>
            <h3>For Restaurants</h3>
            <ul>
              <li>Free registration</li>
              <li>Manage menu online</li>
              <li>Receive direct orders</li>
              <li>Generate professional bills</li>
              <li>Direct UPI payments</li>
              <li>No commission fees</li>
            </ul>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🧾</div>
            <h3>Bill Generation</h3>
            <ul>
              <li>Automatic PDF bills</li>
              <li>GST compliant invoices</li>
              <li>Professional formatting</li>
              <li>Download & print</li>
              <li>Order tracking</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

// 🍽️ RESTAURANT LIST COMPONENT
function RestaurantListView({ restaurants, onShowMessage }) {
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [cart, setCart] = useState([]);

  const addToCart = (item) => {
    const existingItem = cart.find(cartItem => cartItem.name === item.name);
    
    if (existingItem) {
      setCart(cart.map(cartItem =>
        cartItem.name === item.name
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    } else {
      setCart([...cart, { ...item, quantity: 1, cartId: Date.now() }]);
    }
    
    onShowMessage(`Added ${item.name} to cart!`, 'success');
  };

  const removeFromCart = (cartId) => {
    setCart(cart.filter(item => item.cartId !== cartId));
  };

  const updateQuantity = (cartId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(cartId);
      return;
    }
    
    setCart(cart.map(item =>
      item.cartId === cartId
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const clearCart = () => {
    setCart([]);
    onShowMessage('Cart cleared!', 'info');
  };

  if (selectedRestaurant) {
    return (
      <RestaurantDetailView
        restaurant={selectedRestaurant}
        cart={cart}
        onAddToCart={addToCart}
        onUpdateQuantity={updateQuantity}
        onRemoveFromCart={removeFromCart}
        onClearCart={clearCart}
        onCalculateTotal={calculateTotal}
        onBack={() => setSelectedRestaurant(null)}
        onShowMessage={onShowMessage}
      />
    );
  }

  return (
    <div className="restaurant-list-view">
      <div className="section-header">
        <h2>🍽️ Available Restaurants</h2>
        <p>Choose a restaurant to start ordering</p>
      </div>

      {restaurants.length === 0 ? (
        <div className="empty-state">
          <h3>No Restaurants Available</h3>
          <p>Be the first to register your restaurant!</p>
          <button 
            className="btn-primary"
            onClick={() => window.location.reload()}
          >
            Refresh List
          </button>
        </div>
      ) : (
        <div className="restaurants-grid">
          {restaurants.map(restaurant => (
            <div key={restaurant._id} className="restaurant-card">
              <div className="restaurant-info">
                <h3>{restaurant.name}</h3>
                <p className="restaurant-address">📍 {restaurant.address}</p>
                <p className="restaurant-phone">📞 {restaurant.phone}</p>
                {restaurant.menu && restaurant.menu.length > 0 && (
                  <p className="menu-count">
                    {restaurant.menu.length} menu items available
                  </p>
                )}
              </div>
              
              <div className="restaurant-actions">
                <button 
                  className="btn-primary"
                  onClick={() => setSelectedRestaurant(restaurant)}
                >
                  View Menu & Order
                </button>
                
                {restaurant.upiId && (
                  <p className="upi-available">✅ UPI Payments Available</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// 🏪 RESTAURANT DETAIL COMPONENT
function RestaurantDetailView({
  restaurant,
  cart,
  onAddToCart,
  onUpdateQuantity,
  onRemoveFromCart,
  onClearCart,
  onCalculateTotal,
  onBack,
  onShowMessage
}) {
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(null);

  const categories = [...new Set(restaurant.menu?.map(item => item.category) || [])];

  const placeOrder = async (orderData) => {
    try {
      const response = await axios.post(`${API_BASE}/orders`, orderData);
      onShowMessage('Order placed successfully!', 'success');
      setOrderPlaced(response.data.order);
      onClearCart();
    } catch (error) {
      onShowMessage('Failed to place order: ' + error.message, 'error');
    }
  };

  if (orderPlaced) {
    return (
      <OrderConfirmationView
        order={orderPlaced}
        restaurant={restaurant}
        onBackToRestaurants={onBack}
      />
    );
  }

  if (showCheckout) {
    return (
      <CheckoutView
        restaurant={restaurant}
        cart={cart}
        totalAmount={onCalculateTotal()}
        onPlaceOrder={placeOrder}
        onBack={() => setShowCheckout(false)}
      />
    );
  }

  return (
    <div className="restaurant-detail-view">
      <div className="detail-header">
        <button className="btn-back" onClick={onBack}>
          ← Back to Restaurants
        </button>
        <h2>{restaurant.name}</h2>
        <div className="restaurant-details">
          <p>📞 {restaurant.phone} | 📍 {restaurant.address}</p>
          {restaurant.upiId && (
            <p className="upi-info">💳 UPI Payments: {restaurant.upiId}</p>
          )}
        </div>
      </div>

      <div className="detail-content">
        {/* Menu Section */}
        <div className="menu-section">
          <h3>📋 Menu</h3>
          
          {!restaurant.menu || restaurant.menu.length === 0 ? (
            <div className="empty-menu">
              <p>No menu items available yet.</p>
            </div>
          ) : (
            categories.map(category => (
              <div key={category} className="menu-category">
                <h4>{category}</h4>
                <div className="menu-items-grid">
                  {restaurant.menu
                    .filter(item => item.category === category && item.available !== false)
                    .map((item, index) => (
                      <div key={index} className="menu-item-card">
                        <div className="item-info">
                          <h5>{item.name}</h5>
                          <p className="item-description">{item.description}</p>
                          <p className="item-price">₹{item.price}</p>
                        </div>
                        <button
                          className="btn-add-to-cart"
                          onClick={() => onAddToCart(item)}
                        >
                          Add to Cart
                        </button>
                      </div>
                    ))
                  }
                </div>
              </div>
            ))
          )}
        </div>

        {/* Cart Section */}
        {cart.length > 0 && (
          <div className="cart-sidebar">
            <div className="cart-header">
              <h4>🛒 Your Order</h4>
              <button className="btn-clear" onClick={onClearCart}>
                Clear
              </button>
            </div>
            
            <div className="cart-items">
              {cart.map(item => (
                <div key={item.cartId} className="cart-item">
                  <div className="item-details">
                    <span className="item-name">{item.name}</span>
                    <span className="item-price">₹{item.price} × {item.quantity}</span>
                  </div>
                  <div className="item-actions">
                    <button
                      className="btn-quantity"
                      onClick={() => onUpdateQuantity(item.cartId, item.quantity - 1)}
                    >
                      -
                    </button>
                    <span className="quantity">{item.quantity}</span>
                    <button
                      className="btn-quantity"
                      onClick={() => onUpdateQuantity(item.cartId, item.quantity + 1)}
                    >
                      +
                    </button>
                    <button
                      className="btn-remove"
                      onClick={() => onRemoveFromCart(item.cartId)}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="cart-total">
              <strong>Total: ₹{onCalculateTotal()}</strong>
            </div>
            
            <button
              className="btn-checkout"
              onClick={() => setShowCheckout(true)}
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// 💳 CHECKOUT COMPONENT
function CheckoutView({ restaurant, cart, totalAmount, onPlaceOrder, onBack }) {
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    address: '',
    email: '',
    specialInstructions: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!customerInfo.name || !customerInfo.phone || !customerInfo.address) {
      alert('Please fill in all required fields: Name, Phone, and Address');
      return;
    }

    const orderData = {
      restaurantId: restaurant._id,
      customerName: customerInfo.name,
      customerPhone: customerInfo.phone,
      customerAddress: customerInfo.address,
      customerEmail: customerInfo.email,
      items: cart,
      totalAmount: totalAmount,
      specialInstructions: customerInfo.specialInstructions,
      paymentMethod: 'UPI'
    };

    onPlaceOrder(orderData);
  };

  return (
    <div className="checkout-view">
      <div className="checkout-header">
        <button className="btn-back" onClick={onBack}>
          ← Back to Menu
        </button>
        <h2>Checkout</h2>
      </div>

      <div className="checkout-content">
        <div className="order-summary">
          <h3>Order Summary</h3>
          <div className="summary-items">
            {cart.map(item => (
              <div key={item.cartId} className="summary-item">
                <span>{item.name} × {item.quantity}</span>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
          <div className="summary-total">
            <strong>Total: ₹{totalAmount}</strong>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="customer-form">
          <h3>Delivery Information</h3>
          
          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              value={customerInfo.name}
              onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label>Phone Number *</label>
            <input
              type="tel"
              value={customerInfo.phone}
              onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label>Delivery Address *</label>
            <textarea
              value={customerInfo.address}
              onChange={(e) => setCustomerInfo({...customerInfo, address: e.target.value})}
              required
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>Email (Optional)</label>
            <input
              type="email"
              value={customerInfo.email}
              onChange={(e) => setCustomerInfo({...customerInfo, email: e.target.value})}
            />
          </div>

          <div className="form-group">
            <label>Special Instructions (Optional)</label>
            <textarea
              value={customerInfo.specialInstructions}
              onChange={(e) => setCustomerInfo({...customerInfo, specialInstructions: e.target.value})}
              rows="3"
              placeholder="Any special delivery instructions..."
            />
          </div>

          <div className="checkout-actions">
            <button type="button" className="btn-secondary" onClick={onBack}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Place Order
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ✅ ORDER CONFIRMATION COMPONENT
function OrderConfirmationView({ order, restaurant, onBackToRestaurants }) {
  const downloadBill = () => {
    window.open(order.billUrl, '_blank');
  };

  return (
    <div className="order-confirmation-view">
      <div className="confirmation-content">
        <div className="confirmation-header">
          <div className="success-icon">✅</div>
          <h2>Order Confirmed!</h2>
          <p>Your order has been placed successfully</p>
        </div>

        <div className="order-details-card">
          <h3>Order Details</h3>
          <div className="detail-row">
            <span>Order ID:</span>
            <strong>{order.orderId}</strong>
          </div>
          <div className="detail-row">
            <span>Restaurant:</span>
            <span>{restaurant.name}</span>
          </div>
          <div className="detail-row">
            <span>Total Amount:</span>
            <strong>₹{order.totalAmount}</strong>
          </div>
          <div className="detail-row">
            <span>Customer:</span>
            <span>{order.customerName}</span>
          </div>
          <div className="detail-row">
            <span>Delivery Address:</span>
            <span>{order.customerAddress}</span>
          </div>
        </div>

        {restaurant.upiId && (
          <div className="payment-instructions">
            <h3>💳 Payment Instructions</h3>
            <p>Please pay directly to the restaurant using:</p>
            <div className="payment-details">
              <p><strong>UPI ID:</strong> {restaurant.upiId}</p>
              {restaurant.paymentQrCode && (
                <div className="qr-section">
                  <p>Scan QR Code to pay:</p>
                  <img 
                    src={restaurant.paymentQrCode} 
                    alt="Payment QR Code" 
                    className="payment-qr"
                  />
                </div>
              )}
            </div>
            <p className="payment-note">
              After payment, the restaurant will confirm your order and start preparation.
            </p>
          </div>
        )}

        <div className="confirmation-actions">
          <button onClick={downloadBill} className="btn-primary">
            📥 Download Bill
          </button>
          <button onClick={onBackToRestaurants} className="btn-secondary">
            Continue Ordering
          </button>
        </div>
      </div>
    </div>
  );
}

// ➕ RESTAURANT REGISTRATION COMPONENT
function RestaurantRegisterView({ onShowMessage, onLoginSuccess }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '',
    upiId: '',
    paymentQrCode: '',
    gstin: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      onShowMessage('Passwords do not match!', 'error');
      return;
    }

    if (formData.password.length < 6) {
      onShowMessage('Password must be at least 6 characters long', 'error');
      return;
    }

    try {
      const submitData = { ...formData };
      delete submitData.confirmPassword;

      const response = await axios.post(`${API_BASE}/restaurant/register`, submitData);
      
      onShowMessage('Restaurant registered successfully! You can now login.', 'success');
      
      // Clear form
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        password: '',
        confirmPassword: '',
        upiId: '',
        paymentQrCode: '',
        gstin: ''
      });

    } catch (error) {
      onShowMessage(
        error.response?.data?.error || 'Registration failed!', 
        'error'
      );
    }
  };

  return (
    <div className="restaurant-register-view">
      <div className="form-container">
        <h2>Add Your Restaurant</h2>
        <p className="form-subtitle">Join InstaBite and start receiving orders today!</p>

        <form onSubmit={handleSubmit} className="restaurant-form">
          <div className="form-section">
            <h3>Basic Information</h3>
            
            <div className="form-group">
              <label>Restaurant Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                required
              />
            </div>

            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                required
              />
            </div>

            <div className="form-group">
              <label>Full Address *</label>
              <textarea
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                required
                rows="3"
              />
            </div>
          </div>

          <div className="form-section">
            <h3>Security</h3>
            
            <div className="form-group">
              <label>Password * (min 6 characters)</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                required
                minLength="6"
              />
            </div>

            <div className="form-group">
              <label>Confirm Password *</label>
              <input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                required
              />
            </div>
          </div>

          <div className="form-section">
            <h3>Payment Information (Optional - Can add later)</h3>
            <p className="form-help">
              Add your UPI details to receive payments directly from customers
            </p>
            
            <div className="form-group">
              <label>UPI ID</label>
              <input
                type="text"
                value={formData.upiId}
                onChange={(e) => setFormData({...formData, upiId: e.target.value})}
                placeholder="e.g., 9999888877@ybl"
              />
            </div>

            <div className="form-group">
              <label>QR Code Image URL</label>
              <input
                type="text"
                value={formData.paymentQrCode}
                onChange={(e) => setFormData({...formData, paymentQrCode: e.target.value})}
                placeholder="Upload QR to imgur.com and paste link"
              />
              <small className="help-text">
                Take screenshot of your UPI QR, upload to imgur.com, and paste the direct image link
              </small>
            </div>

            <div className="form-group">
              <label>GSTIN (Optional)</label>
              <input
                type="text"
                value={formData.gstin}
                onChange={(e) => setFormData({...formData, gstin: e.target.value})}
                placeholder="e.g., 07AABCU9603R1ZM"
              />
            </div>
          </div>

          <button type="submit" className="btn-primary btn-large">
            Register Restaurant
          </button>
        </form>

        <div className="form-footer">
          <p>Already have an account? <a href="#login" onClick={() => window.location.reload()}>Login here</a></p>
        </div>
      </div>
    </div>
  );
}

// 🔐 RESTAURANT LOGIN COMPONENT
function RestaurantLoginView({ onShowMessage, onLoginSuccess }) {
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    
    try {
      const response = await axios.post(`${API_BASE}/restaurant/login`, credentials);
      
      onShowMessage('Login successful!', 'success');
      
      // Save restaurant info to localStorage
      localStorage.setItem('instabite_restaurant', JSON.stringify(response.data.restaurant));
      
      onLoginSuccess();
      
    } catch (error) {
      onShowMessage(
        error.response?.data?.error || 'Login failed!', 
        'error'
      );
    }
  };

  return (
    <div className="restaurant-login-view">
      <div className="form-container">
        <h2>Restaurant Login</h2>
        <p className="form-subtitle">Access your restaurant dashboard</p>

        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={credentials.email}
              onChange={(e) => setCredentials({...credentials, email: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={credentials.password}
              onChange={(e) => setCredentials({...credentials, password: e.target.value})}
              required
            />
          </div>

          <button type="submit" className="btn-primary btn-large">
            Login to Dashboard
          </button>
        </form>

        <div className="form-footer">
          <p>Don't have an account? <a href="#register" onClick={() => window.location.reload()}>Register here</a></p>
        </div>
      </div>
    </div>
  );
}

// 🏪 RESTAURANT DASHBOARD COMPONENT
function RestaurantDashboardView({ onShowMessage, onLogout }) {
  const [restaurant, setRestaurant] = useState(null);
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [activeTab, setActiveTab] = useState('orders');
  const [newMenuItem, setNewMenuItem] = useState({
    name: '',
    price: '',
    category: '',
    description: ''
  });
  const [paymentInfo, setPaymentInfo] = useState({
    upiId: '',
    paymentQrCode: '',
    gstin: ''
  });

  useEffect(() => {
    const savedRestaurant = localStorage.getItem('instabite_restaurant');
    if (savedRestaurant) {
      const restaurantData = JSON.parse(savedRestaurant);
      setRestaurant(restaurantData);
      loadRestaurantData(restaurantData.id);
    } else {
      onShowMessage('Please login first', 'error');
      onLogout();
    }
  }, []);

  const loadRestaurantData = async (restaurantId) => {
    try {
      // Load restaurant details
      const restaurantResponse = await axios.get(`${API_BASE}/restaurant/${restaurantId}`);
      const restaurantData = restaurantResponse.data.restaurant;
      setRestaurant(restaurantData);
      setMenuItems(restaurantData.menu || []);
      setPaymentInfo({
        upiId: restaurantData.upiId || '',
        paymentQrCode: restaurantData.paymentQrCode || '',
        gstin: restaurantData.gstin || ''
      });

      // Load orders
      const ordersResponse = await axios.get(`${API_BASE}/restaurant/${restaurantId}/orders`);
      setOrders(ordersResponse.data.orders || []);

    } catch (error) {
      onShowMessage('Failed to load restaurant data', 'error');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('instabite_restaurant');
    onLogout();
  };

  const addMenuItem = async (e) => {
    e.preventDefault();
    
    try {
      await axios.post(`${API_BASE}/restaurant/${restaurant._id}/menu`, newMenuItem);
      
      onShowMessage('Menu item added successfully!', 'success');
      setNewMenuItem({ name: '', price: '', category: '', description: '' });
      loadRestaurantData(restaurant._id); // Reload data
      
    } catch (error) {
      onShowMessage('Failed to add menu item', 'error');
    }
  };

  const updatePaymentInfo = async (e) => {
    e.preventDefault();
    
    try {
      await axios.put(`${API_BASE}/restaurant/${restaurant._id}/payment-info`, paymentInfo);
      onShowMessage('Payment information updated successfully!', 'success');
      loadRestaurantData(restaurant._id);
    } catch (error) {
      onShowMessage('Failed to update payment information', 'error');
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`${API_BASE}/orders/${orderId}/status`, { status: newStatus });
      onShowMessage('Order status updated!', 'success');
      loadRestaurantData(restaurant._id);
    } catch (error) {
      onShowMessage('Failed to update order status', 'error');
    }
  };

  if (!restaurant) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading restaurant dashboard...</p>
      </div>
    );
  }

  return (
    <div className="restaurant-dashboard">
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h2>🏪 {restaurant.name} - Dashboard</h2>
          <p>Manage your restaurant, orders, and menu</p>
        </div>
        <button onClick={handleLogout} className="btn-logout">
          Logout
        </button>
      </div>

      {/* Dashboard Tabs */}
      <div className="dashboard-tabs">
        <button 
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          📦 Orders ({orders.length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'menu' ? 'active' : ''}`}
          onClick={() => setActiveTab('menu')}
        >
          📋 Menu ({menuItems.length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'payments' ? 'active' : ''}`}
          onClick={() => setActiveTab('payments')}
        >
          💳 Payments
        </button>
      </div>

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="dashboard-tab-content">
          <h3>Recent Orders</h3>
          
          {orders.length === 0 ? (
            <div className="empty-state">
              <p>No orders yet. Share your restaurant link with customers!</p>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map(order => (
                <div key={order._id} className="order-card">
                  <div className="order-card-header">
                    <div className="order-id">
                      <strong>Order #{order.orderId}</strong>
                      <span className="status-badge">
                        {order.status}
                      </span>
                    </div>
                    <div className="order-date">
                      {new Date(order.orderDate).toLocaleString()}
                    </div>
                  </div>

                  <div className="order-card-body">
                    <div className="customer-info">
                      <p><strong>Customer:</strong> {order.customerName}</p>
                      <p><strong>Phone:</strong> {order.customerPhone}</p>
                      <p><strong>Address:</strong> {order.customerAddress}</p>
                    </div>

                    <div className="order-items">
                      <strong>Items:</strong>
                      {order.items.map((item, index) => (
                        <div key={index} className="order-item-line">
                          {item.name} × {item.quantity} = ₹{item.itemTotal}
                        </div>
                      ))}
                    </div>

                    <div className="order-total">
                      <strong>Total: ₹{order.totalAmount}</strong>
                    </div>
                  </div>

                  <div className="order-card-actions">
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                      className="status-select"
                    >
                      <option value="pending">⏳ Pending</option>
                      <option value="confirmed">✅ Confirmed</option>
                      <option value="preparing">👨‍🍳 Preparing</option>
                      <option value="ready">📦 Ready</option>
                      <option value="completed">🎉 Completed</option>
                      <option value="cancelled">❌ Cancelled</option>
                    </select>

                    <button 
                      onClick={() => window.open(order.billUrl, '_blank')} 
                      className="btn-bill"
                    >
                      📥 Download Bill
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Menu Tab */}
      {activeTab === 'menu' && (
        <div className="dashboard-tab-content">
          <div className="menu-management">
            <div className="add-menu-item">
              <h3>Add New Menu Item</h3>
              <form onSubmit={addMenuItem} className="menu-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Item Name</label>
                    <input
                      type="text"
                      value={newMenuItem.name}
                      onChange={(e) => setNewMenuItem({...newMenuItem, name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Price (₹)</label>
                    <input
                      type="number"
                      value={newMenuItem.price}
                      onChange={(e) => setNewMenuItem({...newMenuItem, price: e.target.value})}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Category</label>
                    <input
                      type="text"
                      value={newMenuItem.category}
                      onChange={(e) => setNewMenuItem({...newMenuItem, category: e.target.value})}
                      required
                      placeholder="e.g., Starters, Main Course, Desserts"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={newMenuItem.description}
                    onChange={(e) => setNewMenuItem({...newMenuItem, description: e.target.value})}
                    rows="2"
                  />
                </div>
                <button type="submit" className="btn-primary">
                  Add to Menu
                </button>
              </form>
            </div>

            <div className="current-menu">
              <h3>Current Menu Items</h3>
              {menuItems.length === 0 ? (
                <p>No menu items yet. Add your first item above.</p>
              ) : (
                <div className="menu-items-list">
                  {menuItems.map((item, index) => (
                    <div key={index} className="menu-item-display">
                      <div className="item-details">
                        <strong>{item.name}</strong>
                        <span className="item-price">₹{item.price}</span>
                      </div>
                      <div className="item-meta">
                        <span className="item-category">{item.category}</span>
                        {item.description && (
                          <span className="item-description">- {item.description}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Payments Tab */}
      {activeTab === 'payments' && (
        <div className="dashboard-tab-content">
          <div className="payment-management">
            <h3>Payment Setup</h3>
            <p>Setup your UPI details to receive payments directly from customers</p>
            
            <form onSubmit={updatePaymentInfo} className="payment-form">
              <div className="form-group">
                <label>UPI ID</label>
                <input
                  type="text"
                  value={paymentInfo.upiId}
                  onChange={(e) => setPaymentInfo({...paymentInfo, upiId: e.target.value})}
                  placeholder="e.g., 9999888877@ybl"
                />
              </div>

              <div className="form-group">
                <label>QR Code Image URL</label>
                <input
                  type="text"
                  value={paymentInfo.paymentQrCode}
                  onChange={(e) => setPaymentInfo({...paymentInfo, paymentQrCode: e.target.value})}
                  placeholder="Upload QR to imgur.com and paste direct image link"
                />
                <small className="help-text">
                  Take screenshot of your UPI QR code, upload to imgur.com, and paste the direct image link here
                </small>
              </div>

              <div className="form-group">
                <label>GSTIN (Optional)</label>
                <input
                  type="text"
                  value={paymentInfo.gstin}
                  onChange={(e) => setPaymentInfo({...paymentInfo, gstin: e.target.value})}
                  placeholder="e.g., 07AABCU9603R1ZM"
                />
              </div>

              <button type="submit" className="btn-primary">
                Update Payment Information
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
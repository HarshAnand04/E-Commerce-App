// State
let token = localStorage.getItem('token') || null;
let user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;
let isLoginMode = true;

// DOM Elements
const authLink = document.getElementById('auth-link');
const cartLink = document.getElementById('cart-link');
const authModal = document.getElementById('auth-modal');
const toast = document.getElementById('toast');

// Initialize
function init() {
  updateAuthUI();
  fetchProducts();
  if (token) fetchCart();
}

// Navigation
function showSection(sectionId) {
  document.querySelectorAll('section').forEach(sec => {
    sec.classList.remove('active-section');
    sec.classList.add('hidden-section');
  });
  document.getElementById(`${sectionId}-section`).classList.remove('hidden-section');
  document.getElementById(`${sectionId}-section`).classList.add('active-section');
  
  if(sectionId === 'cart' && token) fetchCart();
  if(sectionId === 'cart' && !token) showToast('Please login to view cart');
}

// Auth UI Logic
function updateAuthUI() {
  if (token && user) {
    authLink.innerText = `Logout (${user.name})`;
    authLink.onclick = logout;
  } else {
    authLink.innerText = 'Login';
    authLink.onclick = toggleAuthModal;
    cartLink.innerText = 'Cart (0)';
  }
}

function toggleAuthModal() {
  authModal.classList.toggle('show');
}

function toggleAuthMode() {
  isLoginMode = !isLoginMode;
  document.getElementById('auth-title').innerText = isLoginMode ? 'Welcome Back' : 'Create Account';
  document.getElementById('auth-btn').innerText = isLoginMode ? 'Login' : 'Register';
  const nameInput = document.getElementById('auth-name');
  if (isLoginMode) {
    nameInput.classList.add('hidden-input');
  } else {
    nameInput.classList.remove('hidden-input');
  }
  document.querySelector('.toggle-text').innerHTML = isLoginMode ? 
    `Don't have an account? <span class="highlight-text">Register</span>` : 
    `Already have an account? <span class="highlight-text">Login</span>`;
}

// API Calls
async function handleAuth() {
  const email = document.getElementById('auth-email').value;
  const password = document.getElementById('auth-password').value;
  const name = document.getElementById('auth-name').value;

  const endpoint = isLoginMode ? '/api/users/login' : '/api/users/register';
  const body = isLoginMode ? { email, password } : { name, email, password };

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    
    const data = await res.json();
    
    if (res.ok) {
      token = data.token;
      user = data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      toggleAuthModal();
      updateAuthUI();
      fetchCart();
      showToast(isLoginMode ? 'Logged in successfully!' : 'Registration successful!');
    } else {
      showToast(data.message || 'Authentication failed');
    }
  } catch (err) {
    showToast('Network error');
  }
}

function logout() {
  token = null;
  user = null;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  updateAuthUI();
  showSection('store');
  showToast('Logged out');
}

// Product Logic
async function fetchProducts() {
  try {
    const res = await fetch('/api/products');
    const products = await res.json();
    const grid = document.getElementById('product-grid');
    grid.innerHTML = '';
    
    products.forEach(p => {
      // Determine image based on name for the demo
      let img = 'images/headphones.png'; // default
      if (p.name.toLowerCase().includes('watch')) img = 'images/smartwatch.png';
      if (p.name.toLowerCase().includes('keyboard')) img = 'images/keyboard.png';

      const card = document.createElement('div');
      card.className = 'product-card glass-panel';
      card.innerHTML = `
        <img src="${img}" alt="${p.name}" class="product-img">
        <div class="product-info">
          <div class="product-title">${p.name}</div>
          <div class="product-price">$${p.price.toFixed(2)}</div>
          <p style="font-size: 0.95rem; color: #ccc; margin-bottom: 10px;">${p.description}</p>
          <p style="font-size: 0.9rem; color: #888; margin-bottom: 15px;">Stock: ${p.stock}</p>
          <button class="btn primary-btn" onclick="addToCart('${p._id}')" ${p.stock === 0 ? 'disabled' : ''}>
            ${p.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      `;
      grid.appendChild(card);
    });
  } catch (err) {
    document.getElementById('product-grid').innerHTML = '<p>Failed to load products.</p>';
  }
}

// Cart Logic
async function fetchCart() {
  if (!token) return;
  try {
    const res = await fetch('/api/cart', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      const cart = await res.json();
      renderCart(cart);
    }
  } catch (err) {
    console.error(err);
  }
}

async function addToCart(productId) {
  if (!token) {
    toggleAuthModal();
    return;
  }
  
  try {
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ productId, quantity: 1 })
    });
    
    const data = await res.json();
    if (res.ok) {
      showToast('Added to cart!');
      fetchCart();
    } else {
      showToast(data.message || 'Could not add to cart');
    }
  } catch (err) {
    showToast('Error adding to cart');
  }
}

async function removeFromCart(productId) {
  try {
    const res = await fetch(`/api/cart/${productId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      fetchCart();
    }
  } catch (err) {
    console.error(err);
  }
}

function renderCart(cart) {
  const container = document.getElementById('cart-items');
  let total = 0;
  let itemCount = 0;
  container.innerHTML = '';
  
  if (!cart.items || cart.items.length === 0) {
    container.innerHTML = '<p>Your cart is empty.</p>';
    cartLink.innerText = 'Cart (0)';
    document.getElementById('cart-total').innerText = '$0.00';
    return;
  }

  cart.items.forEach(item => {
    // Determine image
    let img = 'images/headphones.png'; 
    if (item.productId.name.toLowerCase().includes('watch')) img = 'images/smartwatch.png';
    if (item.productId.name.toLowerCase().includes('keyboard')) img = 'images/keyboard.png';

    const itemTotal = item.productId.price * item.quantity;
    total += itemTotal;
    itemCount += item.quantity;

    const el = document.createElement('div');
    el.className = 'cart-item glass-panel';
    el.innerHTML = `
      <img src="${img}" alt="${item.productId.name}">
      <div class="cart-item-details">
        <h4>${item.productId.name}</h4>
        <div style="color: var(--accent-1); margin: 5px 0;">$${item.productId.price.toFixed(2)}</div>
        <div style="display:flex; justify-content: space-between; align-items:center; margin-top: 10px;">
          <span>Qty: ${item.quantity}</span>
          <button style="background:none; border:none; color:#f00; cursor:pointer;" onclick="removeFromCart('${item.productId._id}')">Remove</button>
        </div>
      </div>
    `;
    container.appendChild(el);
  });

  cartLink.innerText = `Cart (${itemCount})`;
  document.getElementById('cart-total').innerText = `$${total.toFixed(2)}`;
}

// Checkout
async function checkout() {
  if (!token) return;
  document.getElementById('checkout-btn').innerText = 'Processing...';
  
  try {
    const res = await fetch('/api/orders/checkout', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    const data = await res.json();
    document.getElementById('checkout-btn').innerText = 'Checkout Securely';
    
    if (res.ok) {
      showToast('Order Placed Successfully! 🎉');
      fetchCart(); // Will empty out
      fetchProducts(); // Refresh stock
    } else {
      showToast(data.message || 'Checkout Failed');
    }
  } catch (err) {
    document.getElementById('checkout-btn').innerText = 'Checkout Securely';
    showToast('Network error during checkout');
  }
}

// Utilities
function showToast(msg) {
  toast.innerText = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// Boot
init();

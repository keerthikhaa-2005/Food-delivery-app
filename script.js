let currentUser = null;
let cart = [];

function login() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  fetch("http://localhost:3000/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.userId) {
      currentUser = data.userId;
      document.getElementById('login').style.display = 'none';
      document.getElementById('app').style.display = 'block';
      loadRestaurants();
    } else {
      alert('❌ Invalid credentials');
    }
  });
}

function getItemEmoji(name) {
  const lower = name.toLowerCase();
  if (lower.includes('pizza') || lower.includes('margherita') || lower.includes('pepperoni') || lower.includes('veggie')) return '🍕';
  if (lower.includes('burger') || lower.includes('cheese') || lower.includes('veg') || lower.includes('chicken')) return '🍔';
  if (lower.includes('coke') || lower.includes('sprite') || lower.includes('juice') || lower.includes('coffee') || lower.includes('tea') || lower.includes('milkshake')) return '🥤';
  if (lower.includes('cake') || lower.includes('ice cream')) return '🍰';
  if (lower.includes('fries') || lower.includes('onion rings')) return '🍟';
  return '🍽️';
}

function loadRestaurants() {
  fetch("http://localhost:3000/restaurants")
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById("restaurants");
      container.innerHTML = '';
      data.forEach(restaurant => {
        const div = document.createElement("div");
        div.className = "restaurant";

        let menuHTML = "";
        Object.keys(restaurant.menu).forEach(category => {
          const emojiMap = {
            "Pizzas": "🍕",
            "Burgers": "🍔",
            "Beverages": "🥤",
            "Desserts": "🍰",
            "Sides": "🍟"
          };
          const emoji = emojiMap[category] || "🍽️";
          menuHTML += `<h3>${emoji} ${category}</h3>`;
          restaurant.menu[category].forEach(item => {
            const itemEmoji = getItemEmoji(item.name);
            menuHTML += `
              <p>
                <span>${itemEmoji} ${item.name} - ₹${item.price}</span>
                <div class="item-controls">
                  <input type="number" id="qty-${item.id}" min="1" value="1">
                  <button onclick="addToCart(${item.id}, '${item.name}', ${item.price})">
                    🛒 Add to Cart
                  </button>
                </div>
              </p>
            `;
          });
        });

        div.innerHTML = `<h2>${restaurant.name}</h2>${menuHTML}`;
        container.appendChild(div);
      });
    });
}

function addToCart(id, name, price) {
  const qty = parseInt(document.getElementById(`qty-${id}`).value);
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.quantity += qty;
  } else {
    cart.push({ id, name, price, quantity: qty });
  }
  updateCart();
}

function updateCart() {
  const cartDiv = document.getElementById('cartItems');
  cartDiv.innerHTML = '';
  let total = 0;
  if (cart.length === 0) {
    cartDiv.innerHTML = '<p>🛒 Your cart is empty</p>';
  } else {
    cart.forEach(item => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;
      cartDiv.innerHTML += `<p>${getItemEmoji(item.name)} ${item.name} x ${item.quantity} - ₹${itemTotal}</p>`;
    });
    cartDiv.innerHTML += `<p><strong>💰 Total: ₹${total}</strong></p>`;
  }
}

function checkout() {
  if (cart.length === 0) {
    alert('🛒 Cart is empty');
    return;
  }
  let total = 0;
  cart.forEach(item => {
    total += item.price * item.quantity;
  });
  document.getElementById('checkoutTotal').innerHTML = `<strong>💰 Total: ₹${total}</strong>`;
  document.getElementById('app').style.display = 'none';
  document.getElementById('checkout').style.display = 'block';
}

function backToApp() {
  document.getElementById('orders').style.display = 'none';
  document.getElementById('app').style.display = 'block';
}

function viewOrders() {
  fetch(`http://localhost:3000/orders/${currentUser}`)
  .then(res => res.json())
  .then(data => {
    const orderDiv = document.getElementById('orderList');
    orderDiv.innerHTML = '';
    if (data.length === 0) {
      orderDiv.innerHTML = '<p>📭 No orders yet</p>';
    } else {
      data.forEach(order => {
        let itemsHTML = order.items.map(item => `${getItemEmoji(item.name)} ${item.name} x ${item.quantity}`).join(', ');
        orderDiv.innerHTML += `<div class="order"><p><strong>📦 Order #${order.id}</strong></p><p>Items: ${itemsHTML}</p><p>📍 Address: ${order.address}</p><p>💳 Payment: ${order.payment}</p><p>🚚 Status: ${order.status}</p></div>`;
      });
    }
    document.getElementById('app').style.display = 'none';
    document.getElementById('orders').style.display = 'block';
  });
}

function placeOrder() {
  const address = document.getElementById('address').value;
  const payment = document.getElementById('payment').value;
  if (!address) {
    alert('📍 Please enter address');
    return;
  }
  fetch("http://localhost:3000/order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId: currentUser, items: cart, address, payment })
  })
  .then(res => res.json())
  .then(data => {
    alert('✅ Order placed successfully!');
    cart = [];
    updateCart();
    document.getElementById('checkout').style.display = 'none';
    document.getElementById('app').style.display = 'block';
  });
}

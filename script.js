// ── MENU DATA ──
const menuItems = [
  {
    name: "Chicken Biryani",
    price: 250,
    category: "Indian",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&q=80"
  },
  {
    name: "Paneer Butter Masala",
    price: 200,
    category: "Indian",
    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&q=80"
  },
  {
    name: "Masala Dosa",
    price: 130,
    category: "Indian",
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400&q=80"
  },
  {
    name: "Margherita Pizza",
    price: 280,
    category: "Italian",
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&q=80"
  },
  {
    name: "Pasta Arrabiata",
    price: 200,
    category: "Italian",
    image: "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?w=400&q=80"
  },
  {
    name: "Classic Burger",
    price: 160,
    category: "Fast Food",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80"
  },
  {
    name: "Loaded Fries",
    price: 110,
    category: "Fast Food",
    image: "https://images.unsplash.com/photo-1630384060421-cb20aad0b8e2?w=400&q=80"
  },
  {
    name: "Fried Rice",
    price: 170,
    category: "Chinese",
    image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&q=80"
  },
  {
    name: "Chilli Paneer",
    price: 190,
    category: "Chinese",
    image: "https://images.unsplash.com/photo-1645177628172-a94c1f96daee?w=400&q=80"
  }
];

// ── STATE ──
let cart = [];          // [{ item, qty }]
let activeCategory = "All";
let searchQuery = "";

// ── DOM REFS ──
const menuGrid   = document.getElementById("menuGrid");
const cartList   = document.getElementById("cartList");
const cartEmpty  = document.getElementById("cartEmpty");
const cartFooter = document.getElementById("cartFooter");
const cartBadge  = document.getElementById("cartBadge");
const noResults  = document.getElementById("noResults");

// ── RENDER MENU ──
function renderMenu() {
  const filtered = menuItems.filter(item => {
    const matchCat    = activeCategory === "All" || item.category === activeCategory;
    const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  menuGrid.innerHTML = "";
  noResults.style.display = filtered.length === 0 ? "block" : "none";

  filtered.forEach((item, visIdx) => {
    const realIndex = menuItems.indexOf(item);
    const card = document.createElement("div");
    card.className = "card";
    card.style.animationDelay = `${visIdx * 0.05}s`;
    card.innerHTML = `
      <img src="${item.image}" alt="${item.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80'"/>
      <div class="card-body">
        <div class="card-name">${item.name}</div>
        <div class="card-category">${item.category}</div>
        <div class="card-footer">
          <span class="price">₹${item.price}</span>
          <button class="btn-add" onclick="addToCart(${realIndex})">+ Add</button>
        </div>
      </div>
    `;
    menuGrid.appendChild(card);
  });
}

// ── CART HELPERS ──
function addToCart(index) {
  const item = menuItems[index];
  const existing = cart.find(c => c.item.name === item.name);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ item, qty: 1 });
  }
  updateCart();
  flashBadge();
}

function changeQty(name, delta) {
  const entry = cart.find(c => c.item.name === name);
  if (!entry) return;
  entry.qty += delta;
  if (entry.qty <= 0) removeFromCart(name);
  else updateCart();
}

function removeFromCart(name) {
  cart = cart.filter(c => c.item.name !== name);
  updateCart();
}

function clearCart() {
  cart = [];
  updateCart();
}

function flashBadge() {
  cartBadge.classList.remove("pop");
  void cartBadge.offsetWidth; // reflow
  cartBadge.classList.add("pop");
}

// ── RENDER CART ──
function updateCart() {
  cartList.innerHTML = "";
  const totalItems = cart.reduce((s, c) => s + c.qty, 0);
  cartBadge.textContent = totalItems;

  if (cart.length === 0) {
    cartEmpty.style.display  = "block";
    cartFooter.style.display = "none";
    return;
  }

  cartEmpty.style.display  = "none";
  cartFooter.style.display = "block";

  let subtotal = 0;
  cart.forEach(({ item, qty }) => {
    subtotal += item.price * qty;
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="cart-item-name">${item.name}</span>
      <div class="qty-controls">
        <button class="qty-btn" onclick="changeQty('${item.name}', -1)">−</button>
        <span class="qty-num">${qty}</span>
        <button class="qty-btn" onclick="changeQty('${item.name}', 1)">+</button>
      </div>
      <span class="cart-item-price">₹${item.price * qty}</span>
      <button class="remove-btn" onclick="removeFromCart('${item.name}')" title="Remove">✕</button>
    `;
    cartList.appendChild(li);
  });

  const taxes = Math.round(subtotal * 0.05);
  document.getElementById("subtotal").textContent  = subtotal;
  document.getElementById("taxes").textContent     = taxes;
  document.getElementById("grandTotal").textContent = subtotal + taxes;
}

// ── PLACE ORDER ──
function placeOrder() {
  if (cart.length === 0) { alert("Cart is empty!"); return; }

  // Build modal summary
  const summaryDiv = document.getElementById("modalSummary");
  summaryDiv.innerHTML = "";
  cart.forEach(({ item, qty }) => {
    const row = document.createElement("div");
    row.innerHTML = `<span>${item.name} × ${qty}</span><span>₹${item.price * qty}</span>`;
    summaryDiv.appendChild(row);
  });
  const taxes = Math.round(cart.reduce((s,c)=>s+c.item.price*c.qty,0)*0.05);
  const grand  = cart.reduce((s,c)=>s+c.item.price*c.qty,0) + taxes;
  const total = document.createElement("div");
  total.style.cssText = "font-weight:700;border-top:1px solid #ddd;margin-top:8px;padding-top:8px;";
  total.innerHTML = `<span>Grand Total</span><span>₹${grand}</span>`;
  summaryDiv.appendChild(total);

  document.getElementById("modalOverlay").classList.add("show");
  cart = [];
  updateCart();
}

function closeModal() {
  document.getElementById("modalOverlay").classList.remove("show");
}

// ── FILTER ──
function filterCategory(cat, btn) {
  activeCategory = cat;
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  btn.classList.add("active");
  renderMenu();
}

function filterMenu() {
  searchQuery = document.getElementById("searchInput").value;
  renderMenu();
}

// ── CART TOGGLE (mobile) ──
function toggleCart() {
  const sidebar = document.getElementById("cartSidebar");
  sidebar.classList.toggle("cart-open");
}

// ── INIT ──
renderMenu();
updateCart();

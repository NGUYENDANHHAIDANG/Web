
// ====== DANGVJP Frontend (fixed) ======

// ---- Product catalog ----
const PRODUCTS = [
  {id:1, name:"Linen Button Shirt", category:"Men", desc:"Breathable linen, relaxed fit.", priceNew:29.90, priceOld:39.90, rating:4.5, hot:true, img:"assets/img/products/linen-shirt.jpg"},
  {id:2, name:"A-line Summer Skirt", category:"Women", desc:"Flowy silhouette with pockets.", priceNew:24.90, priceOld:32.90, rating:4.9, hot:true, img:"assets/img/products/summer-skirt.jpg"},
  {id:3, name:"Slim Fit Jeans", category:"Men", desc:"Stretch denim, tapered leg.", priceNew:34.90, priceOld:44.90, rating:4.2, hot:false, img:"assets/img/products/slim-fit-jeans.jpg"},
  {id:4, name:"Oversized Tee", category:"Unisex", desc:"Soft cotton, boxy cut.", priceNew:14.90, priceOld:19.90, rating:4.7, hot:true, img:"assets/img/products/oversized-tee.jpg"},
  {id:5, name:"Classic Trench Coat", category:"Women", desc:"Water-repellent, timeless.", priceNew:79.00, priceOld:99.00, rating:4.6, hot:false, img:"assets/img/products/trench-coat.jpg"},
  {id:6, name:"Leather Belt", category:"Accessories", desc:"Full-grain leather.", priceNew:18.50, priceOld:24.50, rating:4.3, hot:false, img:"assets/img/products/leather-belt.jpg"},
  {id:7, name:"White Sneakers", category:"Shoes", desc:"Minimalist everyday shoes.", priceNew:49.90, priceOld:69.90, rating:4.8, hot:true, img:"assets/img/products/white-sneakers.jpg"},
  {id:8, name:"Denim Jacket", category:"Unisex", desc:"Vintage wash, durable.", priceNew:54.90, priceOld:69.90, rating:4.4, hot:false, img:"assets/img/products/denim-jacket.jpg"}
];
const CATEGORIES = ["All","Men","Women","Unisex","Shoes","Accessories"];

// ---- Utilities ----
function formatMoney(v){ return v.toFixed(2) + "$"; }
function discountPercent(newP, oldP){ return Math.round((1 - newP/oldP)*100); }
function stars(rating){
  const full = Math.floor(rating);
  const half = rating - full >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return "★".repeat(full) + (half ? "½" : "") + "☆".repeat(empty);
}
function cardHTML(p){
  const discount = discountPercent(p.priceNew, p.priceOld);
  return `
  <article class="card">
    <div class="img">
      <img src="${p.img}" alt="${p.name}">
      <span class="badge-sale">Discount ${discount}%</span>
      ${p.hot ? `<span class="badge-hot">Hot</span>` : ""}
    </div>
    <div class="body">
      <div class="title">${p.name}</div>
      <div class="desc">${p.desc}</div>
      <div class="price"><span class="new">${formatMoney(p.priceNew)}</span> <span class="old">${formatMoney(p.priceOld)}</span></div>
      <div class="meta"><span class="rating">${stars(p.rating)}</span> <span>• Free returns 30 days</span></div>
      <button class="btn add-to-cart" data-id="${p.id}">Add to cart</button>
    </div>
  </article>`;
}
function renderList(list, elId){
  const el = document.getElementById(elId);
  if(!el) return;
  el.innerHTML = list.map(cardHTML).join("");
}
function initSuggestions(){ const topPicks = PRODUCTS.slice(0,5); renderList(topPicks, "suggestions"); }
function initHot(){ const hot = PRODUCTS.filter(p=>p.hot).slice(0,6); renderList(hot, "hot"); }
function initGridFromQuery(){
  const el = document.getElementById("product-grid");
  if(!el) return;
  const params = new URLSearchParams(window.location.search);
  const cat = params.get("category") || "All";
  const list = cat==="All" ? PRODUCTS : PRODUCTS.filter(p=>p.category===cat);
  const titleEl = document.getElementById("category-title");
  if(titleEl) titleEl.textContent = cat==="All" ? "All Products" : `${cat}`;
  renderList(list, "product-grid");
  const catsEl = document.getElementById("category-pills");
  if(catsEl){
    catsEl.innerHTML = CATEGORIES.map(c=>`<a href="product-list.html?category=${encodeURIComponent(c)}" class="badge">${c}</a>`).join("");
    [...catsEl.querySelectorAll("a")].forEach(a=>{
      const me = new URL(a.href).searchParams.get("category");
      if(me===cat) a.classList.add("active");
    });
  }
}
function setActiveNav(){
  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav a[data-page]").forEach(a=>{
    if(a.dataset.page===here) a.classList.add("active");
  });
}

// ---- Cart (LocalStorage) ----
const CART_KEY = "CART_V1";
function loadCart(){ try{ return JSON.parse(localStorage.getItem(CART_KEY)||"[]"); }catch(e){ return []; } }
function saveCart(c){ localStorage.setItem(CART_KEY, JSON.stringify(c)); }
function findProduct(id){ return PRODUCTS.find(p=>p.id===id); }
function addToCart(id, qty=1){
  const cart = loadCart();
  const item = cart.find(i=>i.id===id);
  if(item){ item.qty += qty; } else { cart.push({id, qty}); }
  saveCart(cart);
  updateCartCount();
}
function removeFromCart(id){
  let cart = loadCart().filter(i=>i.id!==id);
  saveCart(cart);
  renderCartPage();
  updateCartCount();
}
function setQty(id, qty){
  const cart = loadCart();
  const it = cart.find(i=>i.id===id);
  if(!it) return;
  it.qty = Math.max(1, qty|0);
  saveCart(cart);
  renderCartPage();
  updateCartCount();
}
function clearCart(){ saveCart([]); renderCartPage(); updateCartCount(); }
function getCartCount(){ return loadCart().reduce((a,b)=>a+b.qty,0); }
function updateCartCount(){
  const el = document.getElementById("cart-count");
  if(el) el.textContent = getCartCount();
}
function renderCartPage(){
  const tbody = document.getElementById("cart-items");
  const empty = document.getElementById("cart-empty");
  if(!tbody) return; // not on cart page
  const cart = loadCart();
  tbody.innerHTML = "";
  if(cart.length===0){
    if(empty) empty.style.display = "block";
    const subEl = document.getElementById("subtotal");
    const totEl = document.getElementById("total");
    if(subEl) subEl.textContent = "$0.00";
    if(totEl) totEl.textContent = "$0.00";
    return;
  }else{
    if(empty) empty.style.display = "none";
  }
  let subtotal = 0;
  cart.forEach(({id, qty})=>{
    const p = findProduct(id);
    if(!p) return;
    const sub = p.priceNew * qty;
    subtotal += sub;
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>
        <div class="cart-item">
          <img src="${p.img}" alt="${p.name}">
          <div>
            <div class="title">${p.name}</div>
            <div class="small">${p.category} • ${p.desc}</div>
          </div>
        </div>
      </td>
      <td>${formatMoney(p.priceNew)}</td>
      <td>
        <div class="qty">
          <button class="btn qty-dec" data-id="${p.id}">−</button>
          <input class="input qty-input" data-id="${p.id}" style="width:64px;text-align:center" type="number" min="1" value="${qty}">
          <button class="btn qty-inc" data-id="${p.id}">+</button>
        </div>
      </td>
      <td>${formatMoney(sub)}</td>
      <td><button class="btn remove" data-id="${p.id}">Remove</button></td>
    `;
    tbody.appendChild(row);
  });
  const subEl = document.getElementById("subtotal");
  const totEl = document.getElementById("total");
  if(subEl) subEl.textContent = formatMoney(subtotal);
  if(totEl) totEl.textContent = formatMoney(subtotal); // shipping free
}

// Event delegation for cart & add-to-cart buttons
document.addEventListener("click", (e)=>{
  const t = e.target;
  if(t.closest(".add-to-cart")){
    const id = +t.closest(".add-to-cart").dataset.id;
    addToCart(id, 1);
  }
  if(t.closest(".remove")){
    const id = +t.closest(".remove").dataset.id;
    removeFromCart(id);
  }
  if(t.closest(".qty-inc")){
    const id = +t.closest(".qty-inc").dataset.id;
    addToCart(id, 1);
    renderCartPage();
  }
  if(t.closest(".qty-dec")){
    const id = +t.closest(".qty-dec").dataset.id;
    const cart = loadCart();
    const it = cart.find(i=>i.id===id);
    if(it && it.qty>1){ setQty(id, it.qty-1); }
  }
});

document.addEventListener("change", (e)=>{
  const t = e.target;
  if(t.classList.contains("qty-input")){
    const id = +t.dataset.id;
    const v = Math.max(1, parseInt(t.value||"1",10));
    setQty(id, v);
  }
});

document.addEventListener("DOMContentLoaded", ()=>{
  updateCartCount();
  renderCartPage();
  const clearBtn = document.getElementById("clear-cart");
  if(clearBtn) clearBtn.addEventListener("click", clearCart);
  const checkoutBtn = document.getElementById("checkout");
  if(checkoutBtn) checkoutBtn.addEventListener("click", ()=>{
    const user = getCurrentUser();
    if(!user){ alert("Please login before checking out."); window.location.href="login.html"; return; }
    if(loadCart().length===0){ alert("Your cart is empty."); return; }
    window.location.href = "checkout.html";
  });
});

// ===== Auth (LocalStorage) =====
const USERS_KEY = "USERS_V1";
const SESSION_KEY = "SESSION_V1";

function loadUsers(){ try{ return JSON.parse(localStorage.getItem(USERS_KEY)||"[]"); }catch(e){ return []; } }
function saveUsers(u){ localStorage.setItem(USERS_KEY, JSON.stringify(u)); }
function getSession(){ try{ return JSON.parse(localStorage.getItem(SESSION_KEY)||"null"); }catch(e){ return null; } }
function setSession(user){ localStorage.setItem(SESSION_KEY, JSON.stringify(user)); }
function clearSession(){ localStorage.removeItem(SESSION_KEY); }
function getCurrentUser(){ return getSession(); }

function updateAuthUI(){
  const navRight = document.querySelector(".nav-right");
  if(!navRight) return;
  const loginAnchor = navRight.querySelector('a[data-page="login.html"]');
  const user = getCurrentUser();
  if(user){
    if(loginAnchor){
      loginAnchor.textContent = `Logout (${user.username})`;
      loginAnchor.removeAttribute("data-page");
      loginAnchor.href = "#";
      loginAnchor.id = "logout-link";
    }
  }else{
    if(loginAnchor){
      loginAnchor.textContent = "Login";
      loginAnchor.href = "login.html";
      loginAnchor.setAttribute("data-page","login.html");
      loginAnchor.id = "";
    }
  }
}

// Logout handler
document.addEventListener("click", (e)=>{
  const link = e.target.closest("#logout-link");
  if(link){
    clearSession();
    updateAuthUI();
    alert("Logged out.");
  }
});

function handleRegisterForm(){
  const form = document.getElementById("register-form");
  if(!form) return;
  form.addEventListener("submit", (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const {username, email, password, confirm} = data;
    if(!username || !email || !password){
      alert("Please fill in username, email and password.");
      return;
    }
    if(password !== confirm){
      alert("Passwords do not match.");
      return;
    }
    const users = loadUsers();
    if(users.find(u=>u.username.toLowerCase()===username.toLowerCase())){
      alert("Username already exists. Choose another.");
      return;
    }
    const newUser = {username, email, password};
    users.push(newUser);
    saveUsers(users);
    setSession({username});
    alert(`Register success! You are now logged in as ${username}.`);
    updateAuthUI();
    window.location.href = "index.html";
  });
}

function handleLoginForm(){
  const form = document.getElementById("login-form");
  if(!form) return;
  form.addEventListener("submit", (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const {username, password} = data;
    const users = loadUsers();
    const found = users.find(u=>u.username===username && u.password===password);
    if(!found){
      alert("Invalid username or password.");
      return;
    }
    setSession({username});
    alert(`Welcome back, ${username}!`);
    updateAuthUI();
    window.location.href = "index.html";
  });
}

// ===== Orders (LocalStorage) =====
const ORDERS_KEY = "ORDERS_V1";
function loadOrders(){ try{ return JSON.parse(localStorage.getItem(ORDERS_KEY)||"[]"); }catch(e){ return []; } }
function saveOrders(o){ localStorage.setItem(ORDERS_KEY, JSON.stringify(o)); }

function genOrderId(){
  const dt = new Date();
  const y = dt.getFullYear();
  const m = String(dt.getMonth()+1).padStart(2,'0');
  const d = String(dt.getDate()).padStart(2,'0');
  const r = Math.floor(Math.random()*9000)+1000;
  return `DANGVJP-${y}${m}${d}-${r}`;
}

function cartItemsDetailed(){
  return loadCart().map(i=>({ ...i, product: findProduct(i.id), subtotal: +(findProduct(i.id)?.priceNew||0) * i.qty }));
}
function cartTotals(){
  const items = cartItemsDetailed();
  const subtotal = items.reduce((s,it)=>s+it.subtotal,0);
  return {items, subtotal, total: subtotal}; // free shipping
}

function renderCheckoutSummary(){
  const box = document.getElementById("summary-items");
  if(!box) return;
  const {items, subtotal, total} = cartTotals();
  box.innerHTML = items.length? items.map(it=>`
    <div style="display:flex;justify-content:space-between;gap:8px">
      <span>${it.product?.name||"Item"} × ${it.qty}</span>
      <strong>${formatMoney(it.subtotal)}</strong>
    </div>
  `).join("") : "<em>No items in cart.</em>";
  const sEl = document.getElementById("summary-subtotal");
  const tEl = document.getElementById("summary-total");
  if(sEl) sEl.textContent = formatMoney(subtotal);
  if(tEl) tEl.textContent = formatMoney(total);
}

function handleCheckoutPage(){
  const form = document.getElementById("checkout-form");
  if(!form) return;
  const user = getCurrentUser();
  if(!user){
    alert("Please login before checking out.");
    window.location.href = "login.html";
    return;
  }
  if(loadCart().length===0){
    alert("Your cart is empty.");
    window.location.href = "product-list.html";
    return;
  }
  // Prefill email with user if present
  const email = form.querySelector('input[name="email"]');
  if(email && !email.value) email.value = `${user.username}@dangvjp.local`;

  renderCheckoutSummary();

  form.addEventListener("submit", (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    if(!data.fullname || !data.phone || !data.email || !data.address || !data.city || !data.zip || !data.country || !data.payment || !data.agree){
      alert("Please fill in all required fields and agree to the terms.");
      return;
    }
    const {items, subtotal, total} = cartTotals();
    const order = {
      id: genOrderId(),
      user: getCurrentUser()?.username || "guest",
      createdAt: new Date().toISOString(),
      items: items.map(it=>({id: it.id, name: it.product?.name, price: it.product?.priceNew, qty: it.qty, subtotal: it.subtotal})),
      subtotal, total,
      shipping: {
        fullname: data.fullname, phone: data.phone, email: data.email,
        address: data.address, city: data.city, zip: data.zip, country: data.country
      },
      payment: data.payment
    };
    const orders = loadOrders();
    orders.push(order);
    saveOrders(orders);
    clearCart();
    window.location.href = `order-success.html?order=${encodeURIComponent(order.id)}`;
  });
}

// ---- Bootstrapping ----
function init(){
  handleCheckoutPage();
  updateAuthUI();
  handleRegisterForm();
  handleLoginForm();
  setActiveNav();
  initSuggestions();
  initHot();
  initGridFromQuery();
}
document.addEventListener("DOMContentLoaded", init);

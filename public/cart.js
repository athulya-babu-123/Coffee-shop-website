(() => {
  const CART_KEY = "brew-haven-cart";

  const getCart = () => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (!raw) return { items: {} };
      return JSON.parse(raw);
    } catch {
      return { items: {} };
    }
  };

  const setCart = (cart) => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  };

  const parsePrice = (price) => {
    const numeric = Number(String(price).replace(/[^0-9.]/g, ""));
    return Number.isFinite(numeric) ? numeric : 0;
  };

  const formatPrice = (value) => `₹${value.toFixed(2)}`;

  const menuItems = Array.from(document.querySelectorAll(".menu-item"));
  const cartList = document.getElementById("cart-list");
  const cartTotal = document.getElementById("cart-total");
  const checkoutBtn = document.getElementById("checkout-btn");

  const updateMenuQty = (cart) => {
    menuItems.forEach((item) => {
      const name = item.dataset.name;
      const qty = cart.items[name]?.qty || 0;
      const qtyEl = item.querySelector("[data-role='qty']");
      if (qtyEl) qtyEl.textContent = String(qty);
    });
  };

  const renderCart = (cart) => {
    cartList.innerHTML = "";
    const entries = Object.values(cart.items).filter((entry) => entry.qty > 0);

    if (entries.length === 0) {
      cartList.innerHTML = "<li class='cart-empty'>Your cart is empty.</li>";
      cartTotal.textContent = "₹0.00";
      return;
    }

    let total = 0;

    entries.forEach((entry) => {
      const lineTotal = entry.qty * entry.price;
      total += lineTotal;

      const li = document.createElement("li");
      li.className = "cart-item";
      li.dataset.name = entry.name;

      li.innerHTML = `
        <img src="${entry.image}" alt="${entry.name}">
        <div>
          <h4>${entry.name}</h4>
          <p>${entry.qty} x ${formatPrice(entry.price)} = ${formatPrice(lineTotal)}</p>
        </div>
        <div>
          <div class="qty-control" data-role="cart-qty">
            <button class="qty-btn" data-action="decrease" aria-label="Decrease quantity">-</button>
            <span class="qty-value">${entry.qty}</span>
            <button class="qty-btn" data-action="increase" aria-label="Increase quantity">+</button>
          </div>
          <button class="cart-remove" data-action="remove">Remove</button>
        </div>
      `;

      cartList.appendChild(li);
    });

    cartTotal.textContent = formatPrice(total);
  };

  const updateCart = (name, changes) => {
    const cart = getCart();
    const current = cart.items[name] || changes;
    cart.items[name] = { ...current, ...changes };
    if (cart.items[name].qty <= 0) {
      delete cart.items[name];
    }
    setCart(cart);
    updateMenuQty(cart);
    renderCart(cart);
  };

  const bootstrap = () => {
    const cart = getCart();
    updateMenuQty(cart);
    renderCart(cart);
  };

  menuItems.forEach((item) => {
    const name = item.dataset.name;
    const price = parsePrice(item.dataset.price);
    const image = item.dataset.image;

    item.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const action = target.dataset.action;
      if (!action) return;

      const cart = getCart();
      const entry = cart.items[name] || { name, price, image, qty: 0 };

      if (action === "add" || action === "increase") {
        updateCart(name, { ...entry, qty: entry.qty + 1 });
      }

      if (action === "decrease") {
        updateCart(name, { ...entry, qty: entry.qty - 1 });
      }
    });
  });

  cartList.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const action = target.dataset.action;
    if (!action) return;

    const item = target.closest(".cart-item");
    if (!item) return;

    const name = item.dataset.name;
    const cart = getCart();
    const entry = cart.items[name];
    if (!entry) return;

    if (action === "increase") {
      updateCart(name, { ...entry, qty: entry.qty + 1 });
    }

    if (action === "decrease") {
      updateCart(name, { ...entry, qty: entry.qty - 1 });
    }

    if (action === "remove") {
      updateCart(name, { ...entry, qty: 0 });
    }
  });

  checkoutBtn.addEventListener("click", () => {
    const cart = getCart();
    const hasItems = Object.keys(cart.items).length > 0;
    if (!hasItems) {
      alert("Your cart is empty. Add items before checkout.");
      return;
    }

    window.location.href = "/payment";
  });

  document.addEventListener("DOMContentLoaded", bootstrap);
})();

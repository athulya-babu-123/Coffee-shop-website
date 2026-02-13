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

  const formatPrice = (value) => `INR ${value.toFixed(2)}`;

  const summaryList = document.getElementById("payment-summary");
  const totalEl = document.getElementById("payment-total");
  const payBtn = document.getElementById("pay-now");

  const renderSummary = () => {
    const cart = getCart();
    const entries = Object.values(cart.items).filter((entry) => entry.qty > 0);
    summaryList.innerHTML = "";

    if (entries.length === 0) {
      summaryList.innerHTML = "<li class='cart-empty'>Your cart is empty.</li>";
      totalEl.textContent = "INR 0.00";
      payBtn.disabled = true;
      payBtn.classList.add("disabled");
      return;
    }

    let total = 0;

    entries.forEach((entry) => {
      const lineTotal = entry.qty * entry.price;
      total += lineTotal;

      const li = document.createElement("li");
      li.className = "summary-item";
      li.innerHTML = `
        <img src="${entry.image}" alt="${entry.name}">
        <div>
          <strong>${entry.name}</strong>
          <span>${entry.qty} x ${formatPrice(entry.price)}</span>
        </div>
        <span>${formatPrice(lineTotal)}</span>
      `;
      summaryList.appendChild(li);
    });

    totalEl.textContent = formatPrice(total);
    payBtn.disabled = false;
    payBtn.classList.remove("disabled");
  };

  payBtn.addEventListener("click", () => {
    if (payBtn.disabled) return;

    payBtn.disabled = true;
    payBtn.classList.add("disabled");
    payBtn.textContent = "Processing...";

    // Demo checkout completion: clear local cart and return home.
    localStorage.removeItem(CART_KEY);
    window.location.href = "/?orderSuccess=1";
  });

  document.addEventListener("DOMContentLoaded", renderSummary);
})();

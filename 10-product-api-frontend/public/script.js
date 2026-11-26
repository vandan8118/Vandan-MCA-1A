const tableBody = document.getElementById("tableBody");
const msg = document.getElementById("msg");

// API se products laao aur table me dikhao
async function loadProducts() {
  const res = await fetch("/api/products");
  const products = await res.json();

  tableBody.innerHTML = "";
  products.forEach((p) => {
    const row = tableBody.insertRow();
    // textContent use kiya taaki user ka text HTML ki tarah execute na ho (XSS se bachav)
    row.insertCell().textContent = p.id;
    row.insertCell().textContent = p.name;
    row.insertCell().textContent = "₹" + p.price;
    row.insertCell().textContent = p.rating + " ★";
  });
}

// Form submit hone par POST request bhejo
document.getElementById("productForm").addEventListener("submit", async (e) => {
  e.preventDefault();               // page reload roko
  msg.textContent = "";

  const body = {
    name: document.getElementById("name").value,
    price: document.getElementById("price").value,
    rating: document.getElementById("rating").value,
  };

  const res = await fetch("/api/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json();
    msg.textContent = err.error;
    return;
  }
  e.target.reset();
  loadProducts();                   // table dobara render karo
});

loadProducts();

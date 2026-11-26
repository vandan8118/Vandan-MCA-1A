const express = require("express");
const session = require("express-session");
const path = require("path");
const db = require("./db");

const app = express();
const SELLER_PASSWORD = process.env.SELLER_PASSWORD || "admin123";   // seller panel ka password

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Session: har visitor ka cart aur login status yahan store hota hai
app.use(session({ secret: "ecommerce-demo-secret", resave: false, saveUninitialized: true }));

// Har request par pehle ye chalega: cart ready karo aur views ke liye common data do
app.use((req, res, next) => {
  if (!req.session.cart) req.session.cart = {};            // cart = { productId: quantity }
  res.locals.cartCount = Object.values(req.session.cart).reduce((a, b) => a + b, 0);
  res.locals.isSeller = !!req.session.seller;
  res.locals.msg = req.session.msg || null;                // ek baar dikhane wala message
  delete req.session.msg;
  next();
});

/* ---------------- Helper functions ---------------- */

// Cart ke items ko product ki details ke saath return karta hai
function getCartItems(req) {
  const products = db.read("products");
  const items = [];
  for (const id in req.session.cart) {
    const product = products.find((p) => p.id === Number(id));
    if (product) {
      const qty = req.session.cart[id];
      items.push({ product, qty, subtotal: product.price * qty });
    } else {
      delete req.session.cart[id];                         // seller ne product hata diya ho to cart se bhi hatao
    }
  }
  return items;
}
const totalOf = (items) => items.reduce((sum, i) => sum + i.subtotal, 0);

// Product form ka data clean + validate karta hai
function parseProduct(body) {
  const name = (body.name || "").trim();
  const description = (body.description || "").trim();
  const price = Number(body.price);
  let image = (body.image || "").trim();
  if (!image) image = "https://picsum.photos/seed/" + encodeURIComponent(name || "product") + "/300/200";
  let error = null;
  if (!name || !description || isNaN(price) || price < 0) error = "Name, description aur sahi price zaroori hai.";
  else if (!/^https?:\/\//i.test(image)) error = "Image URL http:// ya https:// se shuru hona chahiye.";
  return { data: { name, description, price, image }, error };
}

// Payment form validate karta hai (sirf basic checks)
function validatePayment(b) {
  const errors = [];
  if (!(b.name || "").trim()) errors.push("Name zaroori hai.");
  if (!(b.address || "").trim()) errors.push("Address zaroori hai.");
  const card = (b.card || "").replace(/\s/g, "");
  if (!/^\d{16}$/.test(card)) errors.push("Card number 16 digit ka hona chahiye.");
  const m = /^(\d{2})\/(\d{2})$/.exec((b.expiry || "").trim());
  if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) {
    errors.push("Expiry MM/YY format me dein.");
  } else if (new Date(2000 + Number(m[2]), Number(m[1]), 1) <= new Date()) {
    errors.push("Card expire ho chuka hai.");
  }
  if (!/^\d{3,4}$/.test((b.cvv || "").trim())) errors.push("CVV 3 ya 4 digit ka hona chahiye.");
  return { errors, card };
}

// Demo payment gateway: asli payment nahi hota. Jis card number ka ant 0000 ho wo decline hoga.
function fakeGateway(card) {
  if (card.endsWith("0000")) return { ok: false, reason: "Payment decline ho gaya (test card)." };
  return { ok: true, txnId: "TXN" + Date.now() };
}

/* ---------------- Customer routes ---------------- */

// Saare products dikhao
app.get("/", (req, res) => {
  res.render("products", { title: "Products", products: db.read("products") });
});

// Cart me product add karo
app.post("/cart/add/:id", (req, res) => {
  const id = Number(req.params.id);
  const product = db.read("products").find((p) => p.id === id);
  if (!product) return res.redirect("/");
  req.session.cart[id] = Math.min((req.session.cart[id] || 0) + 1, 99);
  req.session.msg = product.name + " cart me add ho gaya.";
  res.redirect("/");
});

// Cart page
app.get("/cart", (req, res) => {
  const items = getCartItems(req);
  res.render("cart", { title: "Cart", items, total: totalOf(items) });
});

// Quantity update karo (0 ya kam ho to item remove)
app.post("/cart/update/:id", (req, res) => {
  const qty = parseInt(req.body.qty, 10);
  if (isNaN(qty) || qty <= 0) delete req.session.cart[req.params.id];
  else if (req.session.cart[req.params.id]) req.session.cart[req.params.id] = Math.min(qty, 99);
  res.redirect("/cart");
});

// Cart se item hatao
app.post("/cart/remove/:id", (req, res) => {
  delete req.session.cart[req.params.id];
  res.redirect("/cart");
});

// Checkout page (payment form)
app.get("/checkout", (req, res) => {
  const items = getCartItems(req);
  if (items.length === 0) return res.redirect("/cart");
  res.render("checkout", { title: "Checkout", items, total: totalOf(items), errors: [], form: {} });
});

// Payment karke order place karo
app.post("/checkout", (req, res) => {
  const items = getCartItems(req);
  if (items.length === 0) return res.redirect("/cart");
  const total = totalOf(items);                            // total server par hi calculate hota hai (user par bharosa nahi)

  const { errors, card } = validatePayment(req.body);
  const show = (errs) => res.status(400).render("checkout", {
    title: "Checkout", items, total, errors: errs,
    form: { name: req.body.name, address: req.body.address },   // card details wapas form me nahi bhejte
  });
  if (errors.length) return show(errors);

  const payment = fakeGateway(card);
  if (!payment.ok) return show([payment.reason]);

  // Order save karo (card ke sirf last 4 digit rakhte hain)
  const orders = db.read("orders");
  const order = {
    id: "ORD-" + Date.now(),
    sessionId: req.sessionID,
    customer: req.body.name.trim(),
    address: req.body.address.trim(),
    items: items.map((i) => ({ name: i.product.name, price: i.product.price, qty: i.qty })),
    total,
    cardLast4: card.slice(-4),
    txnId: payment.txnId,
    status: "Paid",
    date: new Date().toISOString(),
  };
  orders.push(order);
  db.write("orders", orders);

  req.session.cart = {};                                   // cart khali karo
  req.session.msg = "Payment successful! Order " + order.id + " place ho gaya.";
  res.redirect("/orders");
});

// Is visitor ke saare orders
app.get("/orders", (req, res) => {
  const mine = db.read("orders").filter((o) => o.sessionId === req.sessionID).reverse();
  res.render("orders", { title: "My Orders", orders: mine });
});

/* ---------------- Seller (master panel) routes ---------------- */

// Login ke bina seller pages khulne nahi chahiye
function requireSeller(req, res, next) {
  if (!req.session.seller) return res.redirect("/seller/login");
  next();
}

app.get("/seller/login", (req, res) => res.render("seller-login", { title: "Seller Login", error: null }));

app.post("/seller/login", (req, res) => {
  if (req.body.password !== SELLER_PASSWORD) {
    return res.status(401).render("seller-login", { title: "Seller Login", error: "Galat password." });
  }
  req.session.seller = true;
  res.redirect("/seller");
});

app.get("/seller/logout", (req, res) => {
  req.session.seller = false;
  res.redirect("/");
});

// Dashboard: saare products + saare customers ke orders
app.get("/seller", requireSeller, (req, res) => {
  res.render("seller-dashboard", {
    title: "Seller Panel",
    products: db.read("products"),
    orders: db.read("orders").reverse(),
  });
});

// Naya product form
app.get("/seller/new", requireSeller, (req, res) => {
  res.render("seller-form", { title: "Add Product", product: null, error: null });
});

// Naya product save karo
app.post("/seller/products", requireSeller, (req, res) => {
  const { data, error } = parseProduct(req.body);
  if (error) return res.status(400).render("seller-form", { title: "Add Product", product: data, error });
  const products = db.read("products");
  const id = products.reduce((max, p) => Math.max(max, p.id), 0) + 1;
  products.push({ id, ...data });
  db.write("products", products);
  req.session.msg = "Product add ho gaya.";
  res.redirect("/seller");
});

// Edit form
app.get("/seller/products/:id/edit", requireSeller, (req, res) => {
  const product = db.read("products").find((p) => p.id === Number(req.params.id));
  if (!product) return res.redirect("/seller");
  res.render("seller-form", { title: "Edit Product", product, error: null });
});

// Product update karo
app.post("/seller/products/:id", requireSeller, (req, res) => {
  const products = db.read("products");
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) return res.redirect("/seller");
  const { data, error } = parseProduct(req.body);
  if (error) return res.status(400).render("seller-form", { title: "Edit Product", product: { id: product.id, ...data }, error });
  Object.assign(product, data);
  db.write("products", products);
  req.session.msg = "Product update ho gaya.";
  res.redirect("/seller");
});

// Product delete karo
app.post("/seller/products/:id/delete", requireSeller, (req, res) => {
  const products = db.read("products").filter((p) => p.id !== Number(req.params.id));
  db.write("products", products);
  req.session.msg = "Product delete ho gaya.";
  res.redirect("/seller");
});

app.listen(3000, () => console.log("Store chal raha hai: http://localhost:3000"));

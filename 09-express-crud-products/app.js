const express = require("express");
const methodOverride = require("method-override");
const path = require("path");
const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
// HTML form sirf GET/POST support karta hai, isliye ?_method=PUT / DELETE use karenge
app.use(methodOverride("_method"));

// Products memory me store hain (array)
let products = [
  { id: 1, name: "Keyboard", price: 799, description: "Mechanical keyboard with blue switches" },
  { id: 2, name: "Mouse", price: 399, description: "Wireless optical mouse" },
];
let nextId = 3;

// Form se aaya data clean karne ka helper
function cleanBody(body) {
  return {
    name: (body.name || "").trim(),
    price: Number(body.price),
    description: (body.description || "").trim(),
  };
}
// Data valid hai ya nahi check karta hai
function isValid(p) {
  return p.name !== "" && p.price >= 0 && !isNaN(p.price) && p.description !== "";
}

// Home ko /products par bhej do
app.get("/", (req, res) => res.redirect("/products"));

// INDEX (Read all): GET /products
app.get("/products", (req, res) => res.render("index", { products }));

// NEW: GET /products/new -> naya product form (:id wale route se pehle likhna zaroori hai)
app.get("/products/new", (req, res) => res.render("new", { error: null }));

// CREATE: POST /products
app.post("/products", (req, res) => {
  const p = cleanBody(req.body);
  if (!isValid(p)) return res.status(400).render("new", { error: "Sabhi fields sahi se bharein." });
  products.push({ id: nextId++, ...p });
  res.redirect("/products");
});

// SHOW (Read one): GET /products/:id
app.get("/products/:id", (req, res) => {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) return res.status(404).send("Product nahi mila");
  res.render("show", { product });
});

// EDIT: GET /products/:id/edit -> pehle se bhara hua form
app.get("/products/:id/edit", (req, res) => {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) return res.status(404).send("Product nahi mila");
  res.render("edit", { product, error: null });
});

// UPDATE: PUT /products/:id
app.put("/products/:id", (req, res) => {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) return res.status(404).send("Product nahi mila");
  const p = cleanBody(req.body);
  if (!isValid(p)) return res.status(400).render("edit", { product: { ...product, ...p }, error: "Sabhi fields sahi se bharein." });
  Object.assign(product, p);
  res.redirect("/products/" + product.id);
});

// DELETE: DELETE /products/:id
app.delete("/products/:id", (req, res) => {
  products = products.filter((p) => p.id !== Number(req.params.id));
  res.redirect("/products");
});

app.listen(3000, () => console.log("Server chal raha hai: http://localhost:3000"));

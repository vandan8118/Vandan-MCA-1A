const express = require("express");
const path = require("path");
const app = express();

app.use(express.json());                                   // JSON body padhne ke liye
app.use(express.static(path.join(__dirname, "public")));   // frontend files serve karo

let products = [
  { id: 1, name: "Headphones", price: 1499, rating: 4.5 },
  { id: 2, name: "Smart Watch", price: 2999, rating: 4.2 },
];
let nextId = 3;

// API 1: GET /api/products -> saare products JSON me
app.get("/api/products", (req, res) => res.json(products));

// API 2: POST /api/products -> naya product add karo
app.post("/api/products", (req, res) => {
  const name = (req.body.name || "").trim();
  const price = Number(req.body.price);
  const rating = Number(req.body.rating);

  // Validation: galat data aaye to 400 error bhejo
  if (!name || isNaN(price) || price < 0 || isNaN(rating) || rating < 0 || rating > 5) {
    return res.status(400).json({ error: "Name, price (>=0) aur rating (0-5) sahi dein." });
  }
  const product = { id: nextId++, name, price, rating };
  products.push(product);
  res.status(201).json(product);
});

app.listen(3000, () => console.log("Server chal raha hai: http://localhost:3000"));

// Express import kar rahe hain (web server banane ke liye)
const express = require("express");
const path = require("path");
const app = express();

// Template engine EJS set kiya - views folder ke .ejs files render honge
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Form ka data (POST body) padhne ke liye middleware
app.use(express.urlencoded({ extended: true }));
// public folder ki static files (css) serve karne ke liye
app.use(express.static(path.join(__dirname, "public")));

// Messages aur feedback memory me store honge (database nahi hai)
const messages = [];
const feedbacks = [];

// Route 1: GET / -> Home page
app.get("/", (req, res) => {
  res.render("home", { title: "Home" });
});

// Route 2: GET /about -> About page
app.get("/about", (req, res) => {
  res.render("about", { title: "About" });
});

// Route 3: GET /services -> Services list, data template ko pass kar rahe hain
app.get("/services", (req, res) => {
  const services = ["Web Development", "App Development", "UI/UX Design", "SEO"];
  res.render("services", { title: "Services", services });
});

// Route 4: GET /contact -> Contact form dikhata hai
app.get("/contact", (req, res) => {
  res.render("contact", { title: "Contact", success: false, error: null });
});

// Route 5: POST /contact -> Form submit hone par ye chalega
app.post("/contact", (req, res) => {
  const { name, email, message } = req.body;
  // Validation: koi field khali na ho
  if (!name || !email || !message) {
    return res.render("contact", { title: "Contact", success: false, error: "Sabhi fields bharna zaroori hai." });
  }
  messages.push({ name, email, message });
  res.render("contact", { title: "Contact", success: true, error: null });
});

// Route 6: GET /feedback -> Saare feedback list karta hai + form
app.get("/feedback", (req, res) => {
  res.render("feedback", { title: "Feedback", feedbacks });
});

// Route 7: POST /feedback -> Naya feedback add karke wapas /feedback par redirect
app.post("/feedback", (req, res) => {
  const text = (req.body.text || "").trim();
  if (text) feedbacks.push(text);
  res.redirect("/feedback");
});

// 404 handler: koi route match nahi hua to ye chalega
app.use((req, res) => {
  res.status(404).render("home", { title: "404 - Page not found" });
});

app.listen(3000, () => console.log("Server chal raha hai: http://localhost:3000"));

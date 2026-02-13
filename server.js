const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const menuPath = path.join(__dirname, "data", "menu.json");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

function getMenuItems() {
  const raw = fs.readFileSync(menuPath, "utf8");
  const clean = raw.replace(/^\uFEFF/, "");
  return JSON.parse(clean);
}

app.get("/", (req, res) => {
  const success = req.query.success === "1";
  const orderSuccess = req.query.orderSuccess === "1";

  res.render("index", {
    pageTitle: "Brew Haven Coffee Shop",
    todaySpecial: "Caramel Cold Brew",
    openHours: "7:00 AM - 9:00 PM",
    success,
    orderSuccess
  });
});

app.get("/about", (req, res) => {
  res.render("about", {
    pageTitle: "About Brew Haven"
  });
});

app.get("/menu", (req, res) => {
  const items = getMenuItems();

  res.render("menu", {
    pageTitle: "Our Menu",
    items
  });
});

app.get("/payment", (req, res) => {
  res.render("payment", {
    pageTitle: "Secure Checkout"
  });
});

app.get("/api/menu", (req, res) => {
  const items = getMenuItems();
  res.json({ items });
});

app.post("/contact", (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim();
  const message = String(req.body.message || "").trim();

  if (!name || !email || !message) {
    return res.status(400).send("All fields are required.");
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return res.status(400).send("Please provide a valid email.");
  }

  console.log("New contact form submission:", { name, email, message });
  return res.redirect("/?success=1");
});

app.listen(PORT, () => {
  console.log(`Coffee shop website running at http://localhost:${PORT}`);
});

const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files from frontend directory
app.use(express.static('../frontend'));


const users = [
  { id: 1, username: "user1", password: "pass1" },
  { id: 2, username: "user2", password: "pass2" }
];

const restaurants = [
  {
    id: 1,
    name: "Pizza Palace",
    menu: {
      "Pizzas": [
        { id: 1, name: "Margherita", price: 200 },
        { id: 2, name: "Pepperoni", price: 250 },
        { id: 5, name: "Veggie Supreme", price: 220 }
      ],
      "Beverages": [
        { id: 6, name: "Coke", price: 50 },
        { id: 7, name: "Sprite", price: 50 },
        { id: 8, name: "Orange Juice", price: 60 }
      ],
      "Desserts": [
        { id: 9, name: "Chocolate Cake", price: 120 },
        { id: 10, name: "Ice Cream", price: 80 }
      ]
    }
  },
  {
    id: 2,
    name: "Burger Hub",
    menu: {
      "Burgers": [
        { id: 3, name: "Veg Burger", price: 120 },
        { id: 4, name: "Cheese Burger", price: 150 },
        { id: 11, name: "Chicken Burger", price: 180 }
      ],
      "Beverages": [
        { id: 12, name: "Coffee", price: 70 },
        { id: 13, name: "Tea", price: 50 },
        { id: 14, name: "Milkshake", price: 90 }
      ],
      "Sides": [
        { id: 15, name: "Fries", price: 80 },
        { id: 16, name: "Onion Rings", price: 100 }
      ]
    }
  }
];

let orders = [];

// Login
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
  if (user) {
    res.json({ userId: user.id, message: "Login successful" });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
});

// Get all restaurants
app.get("/restaurants", (req, res) => {
  res.json(restaurants);
});

// Place an order
app.post("/order", (req, res) => {
  const { userId, items, address, payment } = req.body;
  const order = { id: orders.length + 1, userId, items, address, payment, status: "placed" };
  orders.push(order);
  res.json({ message: "Order placed successfully!", orderId: order.id });
});

// Get all orders
app.get("/orders", (req, res) => {
  res.json(orders);
});

// Get orders by user
app.get("/orders/:userId", (req, res) => {
  const userId = parseInt(req.params.userId);
  const userOrders = orders.filter(o => o.userId === userId);
  res.json(userOrders);
});

app.listen(3000, () => {
  console.log("Backend running on http://localhost:3000");
});

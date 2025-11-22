// server.js
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const hbs = require("hbs");
const cors = require("cors");
const QRCode = require("qrcode");
const fs = require("fs");
const multer = require("multer");

// 🔐 NEW: auth deps
const session = require("express-session");
const MongoStore = require("connect-mongo");
const bcrypt = require("bcryptjs");

const MONGO_URL =
  process.env.MONGO_URL || "mongodb://127.0.0.1:27017/digitalmenu";

/* ========== MongoDB ========== */
mongoose
  .connect(MONGO_URL, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => {
    console.error("❌ Mongo connection error:", err);
    process.exit(1);
  });

/* ========== Schemas ========== */
const { Schema } = mongoose;

const MenuItemSchema = new Schema({
  name: String,
  category: String,
  price: Number,
  image: String,
  description: String,
  veg: Boolean,
});
const MenuItem = mongoose.model("MenuItem", MenuItemSchema, "menu");

const OrderSchema = new Schema({
  customerName: { type: String, default: "Guest" },
  tableNumber: { type: Number, default: 0 },
  contact: { type: String, default: "" },
  items: [
    { name: String, quantity: { type: Number, default: 1 }, price: Number },
  ],
  totalPrice: { type: Number, default: 0 },
  status: { type: String, default: "pending" },
  createdAt: { type: Date, default: Date.now },
});
const Order = mongoose.model("Order", OrderSchema, "orders");

// 🔐 NEW: Admin schema
const AdminSchema = new Schema({
  username: { type: String, unique: true },
  passwordHash: String,
});
const Admin = mongoose.model("Admin", AdminSchema, "admins");

/* ========== Express setup ========== */
const app = express();

// CORS (works with Vite @ localhost:5173)
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.options("*", cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use("/images", express.static(path.join(__dirname, "public", "images")));
app.use("/uploads", express.static(path.join(__dirname, "public", "uploads")));
app.use(express.static(path.join(__dirname, "public")));

/* 🔐 NEW: session middleware */
app.use(
  session({
    secret: process.env.SESSION_SECRET || "supersecret-key",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: MONGO_URL }),
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 8, // 8 hours
    },
  })
);

// Multer for uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, "public", "uploads");
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

/* ========== Handlebars ========== */
const templates_path = path.join(__dirname, "templates", "views");
const partials_path = path.join(__dirname, "templates", "partials");
app.set("view engine", "hbs");
app.set("views", templates_path);
if (fs.existsSync(partials_path)) hbs.registerPartials(partials_path);

// Helpers
hbs.registerHelper(
  "multiply",
  (a, b) => (Number(a || 0) * Number(b || 0)).toFixed(0)
);
hbs.registerHelper("ifeq", function (a, b, options) {
  return a == b ? options.fn(this) : options.inverse(this);
});
hbs.registerHelper("eq", function (a, b) {
  return a == b;
});
hbs.registerHelper("calculateTotal", (items) =>
  (items || []).reduce(
    (s, i) => s + Number(i.price || 0) * Number(i.quantity || 1),
    0
  )
);
hbs.registerHelper("now", function (format) {
  const d = new Date();
  if (format === "DD-MM-YYYY") {
    return `${String(d.getDate()).padStart(2, "0")}-${String(
      d.getMonth() + 1
    ).padStart(2, "0")}-${d.getFullYear()}`;
  }
  return d.toDateString();
});

/* 🔐 NEW: auth helpers */
const requireAdmin = (req, res, next) => {
  if (req.session && req.session.adminId) return next();
  return res.redirect("/login");
};

// seed default admin if none
(async () => {
  const count = await Admin.countDocuments();
  if (count === 0) {
    const username = process.env.ADMIN_USER || "admin";
    const password = process.env.ADMIN_PASS || "admin123";
    const passwordHash = await bcrypt.hash(password, 10);
    await Admin.create({ username, passwordHash });
    console.log(
      `👤 Seeded admin -> username: ${username}, password: ${password}`
    );
  }
})();

/* ========== Routes ========== */
app.get("/", (req, res) => res.redirect("/Menu_Dishes"));
app.get("/Home", (req, res) => res.redirect("/Menu_Dishes"));

/* ----- Auth views & endpoints ----- */
// login form
app.get("/login", (req, res) => {
  if (req.session.adminId) return res.redirect("/Dashboard");
  res.render("Login", { title: "Admin Login" });
});

// login submit
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(401).render("Login", { error: "Invalid credentials" });
    const ok = await bcrypt.compare(password, admin.passwordHash);
    if (!ok) return res.status(401).render("Login", { error: "Invalid credentials" });

    req.session.adminId = admin._id.toString();
    req.session.username = admin.username;
    res.redirect("/Dashboard");
  } catch (e) {
    console.error("Login error:", e);
    res.status(500).render("Login", { error: "Server error" });
  }
});

// signout
app.get("/signout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.redirect("/login");
  });
});

/* ----- API used by Vite frontend (aliases included) ----- */

// GET menu
const menuHandler = async (req, res) => {
  try {
    const items = await MenuItem.find();
    res.json(items);
  } catch (err) {
    console.error("GET /api/menu error:", err);
    res.status(500).json({ error: "Failed to fetch menu items" });
  }
};
app.get("/api/menu", menuHandler);
app.get("/api/menus", menuHandler); // alias
app.get("/menu", menuHandler); // alias

// POST order (place order)
const placeOrderHandler = async (req, res) => {
  try {
    const { customerName, contact, tableNumber, items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    const normalized = items.map((i) => ({
      name: i.name,
      price: Number(i.price || 0),
      quantity: Number(i.quantity || 1),
    }));

    const total = normalized.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const order = new Order({
      customerName: (customerName || "Guest").toString(),
      contact: (contact || "").toString(),
      tableNumber: Number(tableNumber) || 0,
      items: normalized,
      totalPrice: total,
      status: "pending",
    });

    await order.save();
    return res.status(200).json({ success: true, orderId: order._id });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return res.status(500).json({ error: "Failed to place order" });
  }
};
app.post("/api/orders", placeOrderHandler);
app.post("/api/order", placeOrderHandler); // alias
app.post("/orders", placeOrderHandler); // alias

// (optional) list orders for any consumer
app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

/* ----- Admin HBS views (🔐 protected) ----- */
app.get("/Dashboard", requireAdmin, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayOrders = await Order.find({
      createdAt: { $gte: today, $lt: tomorrow },
    });
    const pendingOrders = await Order.countDocuments({ status: "pending" });
    const inProgressOrders = await Order.countDocuments({
      $or: [{ status: "making" }, { status: "in-progress" }],
    });
    const completedOrders = await Order.countDocuments({
      $or: [{ status: "ready" }, { status: "completed" }],
    });
    const totalOrders = await Order.countDocuments();
    const menuItemCount = await MenuItem.countDocuments();
    const categoryCount = (await MenuItem.distinct("category")).length;

    res.render("Dashboard", {
      active: "dashboard",
      orders: todayOrders.slice(0, 5),
      stats: {
        todayOrders: todayOrders.length,
        pendingOrders,
        inProgressOrders,
        completedOrders,
        totalOrders,
        menuItemCount,
        categoryCount,
      },
      adminUser: req.session.username || "admin",
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).send("Error loading dashboard");
  }
});

app.get("/Menu_Dishes", requireAdmin, async (req, res) => {
  const MenuItems = await MenuItem.find();
  res.render("Menu_Dishes", { MenuItems, active: "menu" });
});

app.get("/Menu_Dishes_add", requireAdmin, async (req, res) => {
  const categories = await MenuItem.distinct("category");
  res.render("Menu_Dishes_add", {
    categories: categories.map((cat) => ({ _id: cat, title: cat })),
    ...req.query,
  });
});

app.post("/Menu_Dishes_add", requireAdmin, upload.single("image"), async (req, res) => {
  try {
    const { title, description, price, category } = req.body;
    const imageFile = req.file;

    const imageUrl = imageFile
      ? `${req.protocol}://${req.get("host")}/uploads/${imageFile.filename}`
      : `${req.protocol}://${req.get("host")}/images/placeholder.png`;

    if (req.body.id) {
      await MenuItem.findByIdAndUpdate(req.body.id, {
        name: title,
        description,
        price,
        category,
        image: imageUrl,
      });
    } else {
      await new MenuItem({
        name: title,
        description,
        price: Number(price),
        category,
        image: imageUrl,
        veg: true,
      }).save();
    }

    res.redirect("/Menu_Dishes");
  } catch (error) {
    console.error("Add menu error:", error);
    res.status(500).send("Error adding menu item");
  }
});

app.delete("/deleteMenuItem/:id", requireAdmin, async (req, res) => {
  try {
    await MenuItem.findByIdAndDelete(req.params.id);
    res.sendStatus(200);
  } catch (e) {
    res.status(500).send("Error deleting menu item");
  }
});

app.get("/Orders", requireAdmin, async (req, res) => {
  try {
    const filter = req.query.filter;
    let orders = await Order.find().sort({ createdAt: -1 });

    // ✅ TODAY (IST)
    if (filter === "today") {
      const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
      orders = orders.filter(order => {
        const created = new Date(order.createdAt).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
        return created === today;
      });
    }
    // ✅ PENDING
    else if (filter === "pending") {
      orders = orders.filter(order => order.status === "pending");
    }
    // ✅ IN PROGRESS
    else if (filter === "inprogress") {
      orders = orders.filter(order =>
        order.status === "in-progress" || order.status === "making"
      );
    }
    // ✅ COMPLETED
    else if (filter === "completed") {
      orders = orders.filter(order =>
        order.status === "completed" || order.status === "ready"
      );
    }

    res.render("Orders", { orders, filter, active: "orders" });
  } catch (err) {
    console.error("Orders filtering error:", err);
    res.status(500).send("Error loading orders");
  }
});

app.post("/Orders/updateTable/:id", requireAdmin, async (req, res) => {
  const orderId = req.params.id;
  const tableNumber = Number(req.body.tableNumber) || 0;
  await Order.findByIdAndUpdate(orderId, { tableNumber });
  res.sendStatus(200);
});

app.post("/Orders/update/:id", requireAdmin, async (req, res) => {
  const orderId = req.params.id;
  const { status } = req.body;
  await Order.findByIdAndUpdate(orderId, { status });
  res.sendStatus(200);
});

/* ----- QR Codes ----- */
app.get("/QR", requireAdmin, async (req, res) => {
  try {
    const tableNumber = req.query.table || "general";
    const qrDataUrl = await QRCode.toDataURL(
      `${process.env.MENU_URL || "http://localhost:5173/"}?table=${tableNumber}`
    );
    res.render("QR", {
      qrCode: qrDataUrl,
      tableNumber,
      tables: [1, 2, 3, 4, 5],
      active: "qr",
    });
  } catch (err) {
    console.log("QR Error:", err);
    res.status(500).send("QR generation failed.");
  }
});

app.get("/QR/:tableNumber", requireAdmin, async (req, res) => {
  try {
    const tableNumber = req.params.tableNumber;
    const qrDataUrl = await QRCode.toDataURL(
      `${process.env.MENU_URL || "http://localhost:5173/"}?table=${tableNumber}`
    );
    res.render("QR", {
      qrCode: qrDataUrl,
      tableNumber,
      tables: [1, 2, 3, 4, 5],
      active: "qr",
    });
  } catch (err) {
    console.log("QR Error:", err);
    res.status(500).send("QR generation failed.");
  }
});

/* 📈 NEW: daily stats API for chart (date-wise, IST) */
app.get("/api/admin/stats/orders-by-date", requireAdmin, async (req, res) => {
  try {
    const days = Math.max(1, Math.min(90, Number(req.query.days) || 7));
    const now = new Date();
    // Start-of-day in IST (roughly; aggregation uses timezone precisely)
    const start = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    const data = await Order.aggregate([
      { $match: { createdAt: { $gte: start } } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "Asia/Kolkata",
            },
          },
          orders: { $sum: 1 },
          revenue: { $sum: "$totalPrice" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json(
      data.map((d) => ({
        date: d._id,
        orders: d.orders,
        revenue: d.revenue,
      }))
    );
  } catch (e) {
    console.error("stats error:", e);
    res.status(500).json({ error: "Failed to load stats" });
  }
});

/* ========== Start ========== */
const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

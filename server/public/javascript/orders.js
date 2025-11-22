const express = require("express");
const router = express.Router();
const Order = require("../models/Order");   // make sure path is correct

// ✅ SHOW ORDERS + FILTER
router.get("/Orders", async (req, res) => {
  try {
    const filter = req.query.filter;
    let orders = await Order.find().sort({ createdAt: -1 });

    // ✅ TODAY
   // ✅ TODAY (Match using IST)
if (filter === "today") {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

  orders = orders.filter(order => {
    const created = new Date(order.createdAt).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    return created === today;
  });
}


    // ✅ PENDING
    if (filter === "pending") {
      orders = orders.filter(order => order.status === "pending");
    }

    // ✅ IN PROGRESS (includes making)
    if (filter === "inprogress") {
      orders = orders.filter(order =>
        order.status === "in-progress" ||
        order.status === "making"
      );
    }

    // ✅ COMPLETED + READY
    if (filter === "completed") {
      orders = orders.filter(order =>
        order.status === "completed" ||
        order.status === "ready"
      );
    }

    res.render("Orders", { orders, filter });
  } catch (err) {
    console.error("Error loading orders:", err);
    res.status(500).send("Internal Server Error");
  }
});

// ✅ UPDATE ORDER STATUS
router.post("/Orders/update/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const { status } = req.body;

    await Order.findByIdAndUpdate(id, { status });
    res.redirect("back");
  } catch (err) {
    console.error("Failed to update status:", err);
    res.status(500).send("Status update failed");
  }
});

// ✅ UPDATE TABLE NUMBER
router.post("/Orders/updateTable/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const { tableNumber } = req.body;

    await Order.findByIdAndUpdate(id, { tableNumber });
    res.redirect("back");
  } catch (err) {
    console.error("Failed to update table number:", err);
    res.status(500).send("Table number update failed");
  }
});

module.exports = router;

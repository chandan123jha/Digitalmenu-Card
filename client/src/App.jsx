import React, { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useParams,
  useNavigate,
  Navigate,
} from "react-router-dom";

// Navbar component with polished style & smooth toggle button
function Navbar({ darkMode, toggleDarkMode, orderCount, selectedTable }) {
  return (
    <nav
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "16px 24px",
        boxShadow: darkMode
          ? "0 2px 8px rgba(0,0,0,0.6)"
          : "0 2px 8px rgba(0,0,0,0.1)",
        backgroundColor: darkMode ? "#222" : "#fff",
        color: darkMode ? "#f97316" : "#ff6600",
        position: "sticky",
        top: 0,
        zIndex: 50,
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      }}
    >
      <h1
        style={{
          fontWeight: "bold",
          fontSize: "24px",
          display: "flex",
          alignItems: "center",
          gap: 8,
          color: darkMode ? "#fbbf24" : "#ff6600",
          userSelect: "none",
        }}
      >
        🍴 Digital Menu
        {selectedTable && (
          <span style={{
            fontSize: "14px",
            backgroundColor: darkMode ? "#fbbf24" : "#ff6600",
            color: darkMode ? "#222" : "#fff",
            padding: "4px 8px",
            borderRadius: "12px",
            marginLeft: "8px"
          }}>
            Table {selectedTable}
          </span>
        )}
      </h1>
      <button
        onClick={toggleDarkMode}
        style={{
          padding: "8px 18px",
          borderRadius: 20,
          cursor: "pointer",
          backgroundColor: darkMode ? "#fbbf24" : "#ff6600",
          color: darkMode ? "#222" : "#fff",
          border: "none",
          fontWeight: "600",
          transition: "background-color 0.3s ease",
          boxShadow: darkMode
            ? "0 4px 12px rgba(251,191,36, 0.4)"
            : "0 4px 12px rgba(255,102,0, 0.4)",
        }}
      >
        {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
      </button>
      <div
        style={{
          position: "relative",
          marginLeft: 20,
          fontWeight: "bold",
          color: darkMode ? "#fbbf24" : "#333",
          fontSize: 18,
          userSelect: "none",
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
        title="Items in Order"
        aria-live="polite"
      >
        🛒
        <span
          style={{
            backgroundColor: darkMode ? "#fbbf24" : "#ff6600",
            padding: "2px 8px",
            borderRadius: 12,
            color: darkMode ? "#222" : "#fff",
            fontWeight: "700",
            fontSize: 14,
            minWidth: 20,
            textAlign: "center",
          }}
        >
          {orderCount}
        </span>
      </div>
    </nav>
  );
}
// OrderSummary component with scroll if many items, refined style
function OrderSummary({ order, onRemove, onCheckout, darkMode }) {
  const [expanded, setExpanded] = useState(true);
  const total = order.reduce(
    (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
    0
  );

  return (
    <section
      style={{
        maxWidth: 420,
        margin: "30px auto",
        padding: 16,
        borderRadius: 12,
        boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
        backgroundColor: "white",
        color: "#333",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      }}
    >
      <header
        style={{
          cursor: "pointer",
          marginBottom: 8,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          userSelect: "none",
        }}
        onClick={() => setExpanded(!expanded)}
      >
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: "bold" }}>
          🛒 Your Order
        </h2>
        <span style={{ fontSize: 18 }}>{expanded ? "▲" : "▼"}</span>
      </header>

      {expanded && (
        <>
          {order.length === 0 ? (
            <p style={{ color: "#777", fontStyle: "italic" }}>
              No items selected.
            </p>
          ) : (
            <>
              <ul
                style={{
                  listStyle: "none",
                  paddingLeft: 0,
                  maxHeight: 240,
                  overflowY: "auto",
                  marginBottom: 12,
                }}
              >
                {order.map((item, idx) => (
                  <li
                    key={idx}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      borderBottom: "1px solid #eee",
                      padding: "10px 0",
                      alignItems: "center",
                    }}
                  >
                    <span style={{ fontWeight: "600" }}>
                      {item.name} × {item.quantity} – ₹
                      {(item.price || 0) * item.quantity}
                    </span>

                    <button
                      onClick={() => onRemove(idx)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#e63946",
                        cursor: "pointer",
                        fontSize: 14,
                        fontWeight: "600",
                      }}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>

              <div
                style={{
                  marginTop: 10,
                  fontWeight: "bold",
                  fontSize: 20,
                  color: "#ff6600",
                }}
              >
                Total: ₹{total}
              </div>

              <button
                onClick={onCheckout}
                style={{
                  marginTop: 24,
                  width: "100%",
                  padding: "12px 0",
                  borderRadius: 30,
                  border: "none",
                  background: "linear-gradient(90deg, #ff6600, #f97316)",
                  color: "white",
                  fontWeight: "bold",
                  fontSize: 18,
                  cursor: "pointer",
                }}
                disabled={order.length === 0}
              >
                Proceed to Checkout
              </button>
            </>
          )}
        </>
      )}
    </section>
  );
}
// Helper: normalize category strings for consistent comparison
function normalizeCat(s) {
  if (!s && s !== "") return "all";
  try {
    const dec = decodeURIComponent(s.toString());
    return dec.toString().toLowerCase().trim();
  } catch {
    return s.toString().toLowerCase().trim();
  }
}

// Menu component with modern responsive grid & interactive category buttons
function Menu({ menu, onAddToOrder, cartItems, onIncrementItem, onDecrementItem }) {
  const { categoryName } = useParams();
  const navigate = useNavigate();

  const categoryMap = React.useMemo(() => {
    const map = new Map();
    menu.forEach((item) => {
      const raw = (item.category || "Uncategorized").toString().trim();
      const key = normalizeCat(raw);
      if (!map.has(key)) map.set(key, raw);
    });
    return new Map([["all", "All"], ...Array.from(map.entries())]);
  }, [menu]);

  const activeNormalized = categoryName ? normalizeCat(categoryName) : "all";

  const filteredMenu =
    activeNormalized === "all"
      ? menu
      : menu.filter((item) => normalizeCat(item.category) === activeNormalized);

  // Get quantity from cart
  const getQuantityInCart = (itemId) => {
    return cartItems.find((item) => item._id === itemId)?.quantity || 0;
  };

  const handleAddOrIncrement = (item) => {
    const currentQty = getQuantityInCart(item._id);
    if (currentQty === 0) {
      onAddToOrder({ ...item, quantity: 1 });
    } else {
      onIncrementItem(item._id);
    }
  };

  const handleDecrement = (item) => {
    onDecrementItem(item._id);
  };

  return (
    <>
      {/* Category Buttons */}
      <div
        style={{
          display: "flex",
          flexWrap: "nowrap",
          gap: 12,
          margin: "20px 0",
          overflowX: "auto",
          padding: "0 8px",
          scrollbarWidth: "thin",
          scrollbarColor: "#ff6600 transparent",
        }}
      >
        {Array.from(categoryMap.entries()).map(([norm, label]) => (
          <button
            key={norm}
            onClick={() =>
              navigate(norm === "all" ? "/" : `/category/${encodeURIComponent(label)}`)
            }
            style={{
              padding: "8px 20px",
              borderRadius: 30,
              border: "none",
              fontWeight: norm === activeNormalized ? "bold" : "600",
              background:
                norm === activeNormalized
                  ? "linear-gradient(90deg, #ff6600, #f97316)"
                  : "#eee",
              color: norm === activeNormalized ? "white" : "#555",
              cursor: "pointer",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Menu Grid */}
      <div
        className="menu-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: 24,
          paddingBottom: 30,
        }}
      >
        {filteredMenu.length === 0 ? (
          <p style={{ gridColumn: "1/-1", textAlign: "center", fontSize: 18 }}>
            No items found in this category.
          </p>
        ) : (
          filteredMenu.map((item) => (
            <div
              key={item._id}
              className="menu-card"
              style={{
                backgroundColor: "#fff",
                borderRadius: 14,
                boxShadow: "0 10px 20px rgba(0,0,0,0.05)",
                padding: 16,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                transition: "transform 0.3s ease",
              }}
            >
              {/* Image */}
              <img
                src={
                  item.image && item.image.trim() !== ""
                    ? item.image
                    : "https://via.placeholder.com/300x180?text=No+Image"
                }
                alt={item.name}
                style={{
                  borderRadius: 12,
                  marginBottom: 14,
                  width: "100%",
                  height: 150,
                  objectFit: "cover",
                }}
              />

              <h2
                style={{
                  fontSize: 22,
                  margin: "0 0 6px",
                  color: "#333",
                  textAlign: "center",
                }}
              >
                {item.name}
              </h2>

              <p
                style={{
                  margin: "0 0 10px",
                  fontSize: 14,
                  color: "#666",
                  textAlign: "center",
                  fontStyle: "italic",
                }}
              >
                {item.category}
              </p>

              <p
                style={{
                  fontWeight: "bold",
                  fontSize: 18,
                  color: "#ff6600",
                  marginBottom: 14,
                }}
              >
                ₹{item.price}
              </p>

              {/* Add / Qty Controls */}
              {getQuantityInCart(item._id) === 0 ? (
                <button
                  onClick={() => handleAddOrIncrement(item)}
                  style={{
                    backgroundColor: "#22c55e",
                    border: "none",
                    borderRadius: 25,
                    padding: "10px 24px",
                    color: "white",
                    fontWeight: "bold",
                    fontSize: 16,
                    cursor: "pointer",
                  }}
                >
                  ADD
                </button>
              ) : (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    backgroundColor: "#f0fdf4",
                    padding: "6px 16px",
                    borderRadius: "20px",
                    border: "2px solid #22c55e",
                  }}
                >
                  <button
                    onClick={() => handleDecrement(item)}
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      border: "2px solid #22c55e",
                      backgroundColor: "white",
                      color: "#22c55e",
                      fontWeight: "bold",
                      fontSize: "18px",
                      cursor: "pointer",
                    }}
                  >
                    -
                  </button>

                  <span
                    style={{
                      minWidth: "24px",
                      textAlign: "center",
                      fontWeight: "bold",
                      color: "#22c55e",
                      fontSize: "16px",
                    }}
                  >
                    {getQuantityInCart(item._id)}
                  </span>

                  <button
                    onClick={() => handleAddOrIncrement(item)}
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      border: "2px solid #22c55e",
                      backgroundColor: "#22c55e",
                      color: "white",
                      fontWeight: "bold",
                      fontSize: "18px",
                      cursor: "pointer",
                    }}
                  >
                    +
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </>
  );
}
// CheckoutPage component with consistent polished styling
function CheckoutPage({ order, onRemove, onPlaceOrder, selectedTable }) {
  const navigate = useNavigate();
  const total = order.reduce(
    (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
    0
  );

  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    contact: "",
  });

  const handleInputChange = (e) => {
    setCustomerInfo({
      ...customerInfo,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <section
      style={{
        maxWidth: 420,
        margin: "30px auto",
        padding: 20,
        borderRadius: 12,
        boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
        backgroundColor: "white",
        color: "#333",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      }}
    >
      <h2 style={{ fontWeight: "bold", fontSize: 22, marginBottom: 20 }}>
        🛒 Confirm Your Order
      </h2>

      {order.length > 0 && (
        <div
          style={{
            marginBottom: 20,
            padding: 16,
            backgroundColor: "#f9f9f9",
            borderRadius: 8,
          }}
        >
          <h3 style={{ marginBottom: 12, color: "#333" }}>
            Customer Information
          </h3>

          <div style={{ marginBottom: 12 }}>
            <label style={{ display: "block", marginBottom: 4, fontWeight: 600 }}>
              Name:
            </label>
            <input
              type="text"
              name="name"
              value={customerInfo.name}
              onChange={(e) => {
                const value = e.target.value.replace(/[^a-zA-Z\s]/g, "");
                setCustomerInfo({ ...customerInfo, name: value });
              }}
              placeholder="Enter your name"
              style={{
                width: "100%",
                padding: "8px 12px",
                border: "1px solid #ddd",
                borderRadius: 6,
                fontSize: 14,
              }}
              required
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={{ display: "block", marginBottom: 4, fontWeight: 600 }}>
              Contact Number:
            </label>
            <input
              type="tel"
              name="contact"
              value={customerInfo.contact}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "").slice(0, 10);
                setCustomerInfo({ ...customerInfo, contact: value });
              }}
              placeholder="Enter 10 digit mobile number"
              style={{
                width: "100%",
                padding: "8px 12px",
                border: "1px solid #ddd",
                borderRadius: 6,
                fontSize: 14,
              }}
              required
              maxLength={10}
            />
          </div>

          {selectedTable && (
            <div
              style={{
                marginBottom: 12,
                padding: "8px 12px",
                backgroundColor: "#e8f5e8",
                borderRadius: 6,
                border: "1px solid #4caf50",
              }}
            >
              <p style={{ margin: 0, fontSize: 14, color: "#2e7d32", fontWeight: 600 }}>
                📍 Order will be delivered to Table {selectedTable}
              </p>
            </div>
          )}
        </div>
      )}

      {order.length === 0 ? (
        <p style={{ color: "#777" }}>No items selected.</p>
      ) : (
        <ul style={{ listStyle: "none", paddingLeft: 0 }}>
          {order.map((item, idx) => (
            <li
              key={idx}
              style={{
                display: "flex",
                justifyContent: "space-between",
                borderBottom: "1px solid #eee",
                padding: "8px 0",
              }}
            >
              <span>
                {item.name} × {item.quantity} – ₹
                {(item.price || 0) * (item.quantity || 1)}
              </span>

              <button
                onClick={() => onRemove(idx)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#e63946",
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: "600",
                }}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <div
        style={{
          marginTop: 18,
          fontWeight: "bold",
          fontSize: 20,
          color: "#ff6600",
        }}
      >
        Total: ₹{total}
      </div>

      <button
       onClick={async () => {
  console.log("Placing order...");

  if (!customerInfo.name || !customerInfo.contact) {
    alert("Please fill in your name and contact number.");
    return;
  }

  if (!/^[a-zA-Z\s]+$/.test(customerInfo.name)) {
    alert("Name can only contain letters and spaces.");
    return;
  }

  if (!/^\d{10}$/.test(customerInfo.contact)) {
    alert("Please enter a valid 10-digit contact number.");
    return;
  }

  // ✅ You were missing THIS LINE
  const created = await onPlaceOrder(customerInfo);

  console.log("Response from backend:", created);

  const id = created?.orderId || created?._id;

  console.log("Order ID:", id);

  if (id) {
    alert(
      `Order placed successfully! Order ID: ${id}\nWe'll contact you at ${customerInfo.contact} when your order is ready.`
    );
    navigate("/");
  } else {
    alert("Failed to place order. Please try again.");
  }
}}

        disabled={order.length === 0}
        style={{
          marginTop: 24,
          width: "100%",
          padding: "12px 0",
          borderRadius: 30,
          border: "none",
          background: "linear-gradient(90deg, #ff6600 0%, #f97316 100%)",
          color: "white",
          fontWeight: "bold",
          fontSize: 18,
          cursor: order.length === 0 ? "not-allowed" : "pointer",
          boxShadow:
            order.length === 0 ? "none" : "0 6px 18px rgba(255, 102, 0, 0.75)",
        }}
      >
        Place Order
      </button>

      <button
        onClick={() => navigate("/")}
        style={{
          marginTop: 12,
          width: "100%",
          padding: "10px 0",
          borderRadius: 30,
          border: "1px solid #ddd",
          background: "#fff",
          color: "#555",
          fontWeight: "bold",
          fontSize: 16,
          cursor: "pointer",
        }}
      >
        Back to Menu
      </button>
    </section>
  );
}
// AdminDashboard with polling
function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const POLL_INTERVAL_MS = 5000;

  const fetchOrders = React.useCallback(async () => {
    try {
      const res = await fetch("http://localhost:5000/api/orders");
      if (!res.ok) throw new Error("Failed to fetch orders: " + res.status);

      const data = await res.json();
      setOrders(data);
      setError(null);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching orders:", err);
      setError("Failed to load orders");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    const id = setInterval(fetchOrders, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [fetchOrders]);

  const stats = React.useMemo(() => {
    const pendingOrders = orders.filter((o) => o.status === "pending").length;
    const inProgressOrders = orders.filter(
      (o) => o.status === "making" || o.status === "in-progress"
    ).length;
    const completedOrders = orders.filter(
      (o) => o.status === "ready" || o.status === "completed"
    ).length;

    return {
      pendingOrders,
      inProgressOrders,
      completedOrders,
      totalOrders: orders.length,
    };
  }, [orders]);

  async function updateStatus(orderId, newStatus) {
    try {
      const res = await fetch(`http://localhost:5000/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setOrders((prev) =>
          prev.map((order) =>
            order._id === orderId ? { ...order, status: newStatus } : order
          )
        );
      } else {
        alert("Failed to update order status");
      }
    } catch (err) {
      console.error("Network error updating status:", err);
      alert("Network error updating status");
    }
  }

  if (loading) return <p>Loading orders...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div
      style={{
        maxWidth: 850,
        margin: "30px auto",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      }}
    >
      <h2 style={{ marginBottom: 30 }}>Admin Order Dashboard</h2>

      {/* Statistics Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 16,
          marginBottom: 30,
        }}
      >
        <div
          style={{
            backgroundColor: "#ffedd5",
            padding: 20,
            borderRadius: 12,
            borderLeft: "4px solid #f97316",
          }}
        >
          <div style={{ color: "#f97316", fontSize: 28, fontWeight: "bold" }}>
            {stats.totalOrders}
          </div>
          <div style={{ color: "#666", fontSize: 14 }}>Total Orders</div>
        </div>

        <div
          style={{
            backgroundColor: "#fef3c7",
            padding: 20,
            borderRadius: 12,
            borderLeft: "4px solid #eab308",
          }}
        >
          <div style={{ color: "#eab308", fontSize: 28, fontWeight: "bold" }}>
            {stats.pendingOrders}
          </div>
          <div style={{ color: "#666", fontSize: 14 }}>Pending Orders</div>
        </div>

        <div
          style={{
            backgroundColor: "#dbeafe",
            padding: 20,
            borderRadius: 12,
            borderLeft: "4px solid #3b82f6",
          }}
        >
          <div style={{ color: "#3b82f6", fontSize: 28, fontWeight: "bold" }}>
            {stats.inProgressOrders}
          </div>
          <div style={{ color: "#666", fontSize: 14 }}>In Progress</div>
        </div>

        <div
          style={{
            backgroundColor: "#d1fae5",
            padding: 20,
            borderRadius: 12,
            borderLeft: "4px solid #10b981",
          }}
        >
          <div style={{ color: "#10b981", fontSize: 28, fontWeight: "bold" }}>
            {stats.completedOrders}
          </div>
          <div style={{ color: "#666", fontSize: 14 }}>Completed Orders</div>
        </div>
      </div>

      <p style={{ color: "#666", marginTop: -10, marginBottom: 16 }}>
        Showing {orders.length} order{orders.length !== 1 ? "s" : ""}. Auto-refresh every{" "}
        {POLL_INTERVAL_MS / 1000} seconds.
      </p>

      {orders.length === 0 && <p>No orders yet.</p>}

      <ul style={{ listStyle: "none", padding: 0 }}>
        {orders.map((order) => (
          <li
            key={order._id}
            style={{
              border: "1px solid #ccc",
              marginBottom: 20,
              borderRadius: 10,
              padding: 16,
              backgroundColor: "#fefefe",
            }}
          >
            <p>
              <b>Order ID:</b> {order._id}
            </p>
            <p>
              <b>Status:</b>{" "}
              <span style={{ color: "#ff6600", fontWeight: "bold" }}>
                {order.status}
              </span>
            </p>
            <p>
              <b>Placed At:</b> {new Date(order.createdAt).toLocaleString()}
            </p>

            <ul style={{ paddingLeft: 20 }}>
              {order.items.map((item, i) => (
                <li key={i}>
                  {item.name} × {item.quantity} – ₹
                  {(item.price || 0) * (item.quantity || 1)}
                </li>
              ))}
            </ul>

            <p style={{ fontWeight: "bold", marginTop: 8 }}>
              Total: ₹
              {order.items.reduce(
                (sum, item) =>
                  sum + (item.price || 0) * (item.quantity || 1),
                0
              )}
            </p>

            <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
              <button
                onClick={() => updateStatus(order._id, "making")}
                style={{
                  flex: 1,
                  padding: 10,
                  borderRadius: 20,
                  border: "none",
                  cursor: "pointer",
                  backgroundColor: "#f97316",
                  color: "#fff",
                  fontWeight: "600",
                }}
              >
                Mark Making
              </button>

              <button
                onClick={() => updateStatus(order._id, "ready")}
                style={{
                  flex: 1,
                  padding: 10,
                  borderRadius: 20,
                  border: "none",
                  cursor: "pointer",
                  backgroundColor: "#22c55e",
                  color: "#fff",
                  fontWeight: "600",
                }}
              >
                Mark Ready
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Success notification component
function SuccessNotification({ message, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      style={{
        position: "fixed",
        top: "80px",
        right: "20px",
        backgroundColor: "#10b981",
        color: "white",
        padding: "12px 24px",
        borderRadius: "8px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
        zIndex: 1000,
      }}
    >
      <span>✓</span>
      <span style={{ marginLeft: 8 }}>{message}</span>
    </div>
  );
}
// Main AppContent
function AppContent() {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState([]); 
  const [darkMode, setDarkMode] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const navigate = useNavigate();

  // ✅ FIX 1: Load order from localStorage on app start
  useEffect(() => {
    const saved = localStorage.getItem("order");
    if (saved) {
      setOrder(JSON.parse(saved));
    }
  }, []);

  // ✅ FIX 2: Save order to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("order", JSON.stringify(order));
  }, [order]);

  // Get table number from URL params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const table = params.get("table");
    if (table) setSelectedTable(table);
  }, []);

  // Fetch menu from backend
  useEffect(() => {
    fetch("http://localhost:5000/api/menu")
      .then((res) => res.json())
      .then((data) => {
        console.log("menu data:", data);
        setMenu(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Add to order
  function handleAddToOrder(item) {
    setOrder((prev) => {
      const exist = prev.find((o) => o._id === item._id);
      if (exist) {
        setSuccessMessage("Item added to cart!");
        return prev.map((o) =>
          o._id === item._id ? { ...o, quantity: o.quantity + 1 } : o
        );
      }
      setSuccessMessage("Item added to cart!");
      return [...prev, { ...item, quantity: 1 }];
    });
  }

  // Increment quantity
  function handleIncrementItem(id) {
    setOrder((prev) =>
      prev.map((item) =>
        item._id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  }

  // Decrement quantity
  function handleDecrementItem(id) {
    setOrder((prev) =>
      prev
        .map((item) =>
          item._id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((i) => i.quantity > 0)
    );
  }

  function handleRemoveFromOrder(index) {
    setOrder((prev) => prev.filter((_, i) => i !== index));
  }

  // Place order
  async function handlePlaceOrder(customerInfo = {}) {
  if (order.length === 0) return false;

  try {
    const orderItems = order.map((item) => ({
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    }));

    const resp = await fetch("http://localhost:5000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: orderItems,
        customerName: customerInfo.name || "Guest",

        // ✅ FIX: Use selectedTable directly, no parseInt issue
        tableNumber: selectedTable ? Number(selectedTable) : 0,

        contact: customerInfo.contact || "",
      }),
    });

    if (!resp.ok) {
      console.error("Order POST failed:", resp.status);
      return false;
    }

    const created = await resp.json();
    console.log("Order created:", created);

    // ✅ FIX: backend returns { orderId: "..." }
    if (created?.orderId) {
      setOrder([]);
      localStorage.removeItem("order");
      return { _id: created.orderId };
    }

    return false;
  } catch (err) {
    console.error("Network error placing order:", err);
    return false;
  }
}


  if (loading)
    return (
      <h2 style={{ textAlign: "center", marginTop: 40 }}>
        Loading menu...
      </h2>
    );

  return (
    <div
      style={{
        background: darkMode
          ? "#121212"
          : "linear-gradient(135deg, #fdcc74 10%, #a0f6e7 90%)",
        color: darkMode ? "#ddd" : "#333",
        minHeight: "100vh",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      }}
    >
      <Navbar
        darkMode={darkMode}
        toggleDarkMode={() => setDarkMode(!darkMode)}
        orderCount={order.reduce((sum, item) => sum + item.quantity, 0)}
        selectedTable={selectedTable}
      />

      {successMessage && (
        <SuccessNotification
          message={successMessage}
          onClose={() => setSuccessMessage(null)}
        />
      )}

      <main style={{ padding: 24, maxWidth: 980, margin: "auto" }}>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <Menu
                  menu={menu}
                  onAddToOrder={handleAddToOrder}
                  cartItems={order}
                  onIncrementItem={handleIncrementItem}
                  onDecrementItem={handleDecrementItem}
                />
                <OrderSummary
                  order={order}
                  onRemove={handleRemoveFromOrder}
                  onCheckout={() => navigate("/checkout")}
                />
              </>
            }
          />

          <Route
            path="/category/:categoryName"
            element={
              <>
                <Menu
                  menu={menu}
                  onAddToOrder={handleAddToOrder}
                  cartItems={order}
                  onIncrementItem={handleIncrementItem}
                  onDecrementItem={handleDecrementItem}
                />
                <OrderSummary
                  order={order}
                  onRemove={handleRemoveFromOrder}
                  onCheckout={() => navigate("/checkout")}
                />
              </>
            }
          />

          <Route
            path="/checkout"
            element={
              <CheckoutPage
                order={order}
                onRemove={handleRemoveFromOrder}
                onPlaceOrder={handlePlaceOrder}
                selectedTable={selectedTable}
              />
            }
          />

          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
// Root App with Router
export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

const mongoose = require("mongoose");

const menuSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true // e.g., "Veg Biryani"
  },
  price: { 
    type: Number, 
    required: true // e.g., 200
  },
  category: { 
    type: String, 
    required: true // e.g., "Main Course"
  },
  image: { 
    type: String,   
    required: true // e.g., "https://source.unsplash.com/300x200/?vegbiryani"
  }
});

// ✅ Model name and collection fixed
// Model name: "MenuItem" (matches file MenuItems.js)
// Collection: "menu" (already exists in MongoDB)
// in models/MenuItems.js
module.exports = mongoose.model("MenuItem", menuSchema, "menu");


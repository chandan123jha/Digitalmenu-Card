const mongoose = require("mongoose");
const MenuItem = require("./models/MenuItems");

const MONGO_URI = "mongodb://127.0.0.1:27017/digitalmenu";

async function seedData() {
  try {
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected to MongoDB");

    await MenuItem.deleteMany({});
    console.log("🗑️ Old menu items cleared");

    await MenuItem.insertMany([
      // ⭐ Starters
      {
        name: "Veg Spring Rolls",
        price: 150,
        category: "Starters",
        image:
          "http://localhost:5000/images/spring_roll.jpg",
      },
      {
        name: "Chicken Tikka",
        price: 220,
        category: "Starters",
        image:
          "http://localhost:5000/images/chicken_tikka.jpg",
      },
      {
        name: "Paneer Tikka",
        price: 200,
        category: "Starters",
        image:
          "http://localhost:5000/images/paneer_tikka.jpg",
      },
      {
        name: "Hara Bhara Kabab",
        price: 180,
        category: "Starters",
        image:
          "http://localhost:5000/images/hara_bhara_kabab.jpg",
      },
      {
        name: "French Fries",
        price: 120,
        category: "Starters",
        image:
          "http://localhost:5000/images/french_fries.jpg",
      },
      {
        name: "Chilli Paneer",
        price: 190,
        category: "Starters",
        image:
          "http://localhost:5000/images/chilli_paneer.jpg",
      },

      // 🍛 Main Course
      {
        name: "Veg Biryani",
        price: 200,
        category: "Main Course",
        image:
          "http://localhost:5000/images/veg_biryani.jpg",
      },
      {
        name: "Paneer Butter Masala",
        price: 250,
        category: "Main Course",
        image:
          "http://localhost:5000/images/paneer_butter_masala.jpg",
      },
      {
        name: "Butter Chicken",
        price: 300,
        category: "Main Course",
        image:
          "http://localhost:5000/images/butter_chicken.jpg",
      },
      {
        name: "Dal Makhani",
        price: 180,
        category: "Main Course",
        image:
          "http://localhost:5000/images/dal_makhani.jpg",
      },
      {
        name: "Chole Bhature",
        price: 160,
        category: "Main Course",
        image:
          "http://localhost:5000/images/chole_bhature.jpg",
      },
      {
        name: "Fish Curry",
        price: 280,
        category: "Main Course",
        image:
          "http://localhost:5000/images/fish_curry.jpg",
      },
      {
        name: "Pasta Alfredo",
        price: 230,
        category: "Main Course",
        image:
          "http://localhost:5000/images/pasta_alfredo.jpg",
      },

      // 🍰 Desserts
      {
        name: "Gulab Jamun",
        price: 80,
        category: "Desserts",
        image:
          "http://localhost:5000/images/gulab_jamun.jpg",
      },
      {
        name: "Chocolate Brownie",
        price: 150,
        category: "Desserts",
        image:
          "http://localhost:5000/images/chocolate_brownie.jpg",
      },
      {
        name: "Ice Cream Sundae",
        price: 120,
        category: "Desserts",
        image:
          "http://localhost:5000/images/ice_cream_sundae.jpg",
      },
      {
        name: "Rasmalai",
        price: 100,
        category: "Desserts",
        image:
          "http://localhost:5000/images/rasmalai.jpg",
      },
      {
        name: "Cheesecake",
        price: 180,
        category: "Desserts",
        image:
          "http://localhost:5000/images/cheesecake.jpg",
      },
      {
        name: "Fruit Salad",
        price: 90,
        category: "Desserts",
        image:
          "http://localhost:5000/images/fruit_salad.jpg",
      },

      // 🥤 Beverages
      {
        name: "Cold Coffee",
        price: 120,
        category: "Beverages",
        image:
          "http://localhost:5000/images/cold_coffee.jpg",
      },
      {
        name: "Fresh Lime Soda",
        price: 90,
        category: "Beverages",
        image:
          "http://localhost:5000/images/fresh_lime_soda.jpg",
      },
      {
        name: "Mango Shake",
        price: 130,
        category: "Beverages",
        image:
          "http://localhost:5000/images/mango_shake.jpg",
      },
      {
        name: "Masala Chai",
        price: 60,
        category: "Beverages",
        image:
          "http://localhost:5000/images/masala_chai.jpg",
      },
      {
        name: "Hot Chocolate",
        price: 140,
        category: "Beverages",
        image:
          "http://localhost:5000/images/hot_chocolate.jpg",
      },
      {
        name: "Strawberry Shake",
        price: 160,
        category: "Beverages",
        image:
          "http://localhost:5000/images/strawberry_shake.jpg",
      },
      {
        name: "Coca Cola",
        price: 50,
        category: "Beverages",
        image:
          "http://localhost:5000/images/coca_cola.jpg",
      },
    ]);

    console.log("🎉 Menu items added successfully!");
    process.exit();
  } catch (err) {
    console.error("❌ Error seeding data:", err);
    process.exit(1);
  }
}

seedData();

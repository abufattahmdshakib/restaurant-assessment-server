require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
 

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB URI
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.xttfi9y.mongodb.net/?retryWrites=true&w=majority`;
const client = new MongoClient(uri, {
  serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true },
});

async function run() {
  try {
    await client.connect();
    console.log("Connected to MongoDB");

    const database = client.db("foodApp");
    const categoriesCollection = database.collection("categories");
    const foodsCollection = database.collection("foods");

    //CATEGORIES 
    app.get("/api/categories", async (req, res) => {
      try {
        const categories = await categoriesCollection.find({}).toArray();
        res.json(categories);
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch categories" });
      }
    });

    app.post("/api/categories", async (req, res) => {
      const { name } = req.body;
      if (!name) return res.status(400).json({ message: "Category name is required" });

      try {
        const existing = await categoriesCollection.findOne({ name });
        if (existing) return res.status(400).json({ message: "Category already exists" });

        const result = await categoriesCollection.insertOne({ name });
        res.status(201).json({ message: "Category added", category: { _id: result.insertedId, name } });
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to add category" });
      }
    });

    // FOODS
    app.get("/api/foods", async (req, res) => {
      try {
        const foods = await foodsCollection.find({}).toArray();
        res.json(foods);
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch foods" });
      }
    });

    app.post("/api/foods", async (req, res) => {
      const { name, category, price, rating, img } = req.body;
      if (!name || !category || !price || !rating || !img) {
        return res.status(400).json({ message: "All fields are required" });
      }

      try {
        const foodData = { name, category, price: Number(price), rating: Number(rating), img };
        const result = await foodsCollection.insertOne(foodData);
        res.status(201).json({ ...foodData, _id: result.insertedId });
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to add food" });
      }
    });


    // START SERVER
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (err) {
    console.error(err);
  }
}

run().catch(console.dir);

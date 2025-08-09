import { connectDB } from "./lib/db.js";
import express from "express";
import authRoutes from "./routes/auth.route.js"
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import productRoutes from "./routes/product.route.js";





dotenv.config();
const app = express()
const PORT = process.env.PORT || 5005;
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

app.get('/', (req, res) => {
  res.send('Hello World!')
})
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.listen(PORT, () => {
  console.log(`Example app listening on port ${PORT}`)
  connectDB();
})

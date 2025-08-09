import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: 0,
    },
      category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: ["Rings", "Necklace", "Bracelet", "Earrings", "Pendant", "Bangles", "Chain"],
        message: "Category must be one of: Rings, Necklace, Bracelet, Earrings, Pendant, Bangles, Chain",
      },
    },
    stock: {
      type: Number,
      required: [true, "Stock is required"],
      min: 0,
      default: 0,
    },
    images: [
      {
        public_id: String,
        url: String,
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model("Product", productSchema);

export default Product;

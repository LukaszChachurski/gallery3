const mongoose = require("mongoose");

const { Schema, model } = mongoose;

const gallerySchema = new Schema(
  {
    filename: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    status: { type: String, required: true },
  },
  {
    versionKey: false,
    collection: "gallery",
  },
);

module.exports = model("Gallery", gallerySchema);
const mongoose = require("mongoose");

const uri = process.env.MONGODB_URI;

mongoose
  .connect(uri)
  .then(async () => {
    console.log("MongoDB connected successfully");
    console.log("DB NAME:", mongoose.connection.db.databaseName);

    const collections = await mongoose.connection.db
      .listCollections()
      .toArray();
    console.log(
      "COLLECTIONS:",
      collections.map(c => c.name),
    );
  })
  .catch(err => console.error("MongoDB connection error:", err));

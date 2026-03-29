const mongoose = require("mongoose");

const uri =
  "mongodb://chachur_db_user:Daenerys8_8@ac-pabgkqz-shard-00-00.5badhzk.mongodb.net:27017,ac-pabgkqz-shard-00-01.5badhzk.mongodb.net:27017,ac-pabgkqz-shard-00-02.5badhzk.mongodb.net:27017/gallerydb?ssl=true&replicaSet=atlas-4wo4ei-shard-0&authSource=admin&appName=LukaszCh";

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

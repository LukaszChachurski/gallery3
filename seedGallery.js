const mongoose = require("mongoose");
const Gallery = require("./models/Gallery");


const uri =   "mongodb://chachur_db_user:Daenerys8_8@ac-pabgkqz-shard-00-00.5badhzk.mongodb.net:27017,ac-pabgkqz-shard-00-01.5badhzk.mongodb.net:27017,ac-pabgkqz-shard-00-02.5badhzk.mongodb.net:27017/gallerydb?ssl=true&replicaSet=atlas-4wo4ei-shard-0&authSource=admin&appName=LukaszCh";

const images = [
  {
    filename: "isali.png",
    description: "Hot air balloon view",
    price: 2120,
    status: "A",
  },
  {
    filename: "alakent.png",
    description: "Mountain landscape",
    price: 2505,
    status: "A",
  },
  {
    filename: "antalya.png",
    description: "Ancient city ruins",
    price: 3200,
    status: "A",
  },
  {
    filename: "denizli.png",
    description: "Historic travel scene",
    price: 3299,
    status: "A",
  },
  {
    filename: "ancient.png",
    description: "Ancient architecture",
    price: 3999,
    status: "A",
  },
  {
    filename: "gaferli.png",
    description: "This is where memories are made",
    price: 4601,
    status: "A",
  },
  {
    filename: "kas.png",
    description: "Coastal town scenery",
    price: 4789,
    status: "A",
  },
  {
    filename: "muratpasa.png",
    description: "City district scene",
    price: 5000,
    status: "A",
  },
  {
    filename: "navsehir.png",
    description: "Rock formation view",
    price: 5200,
    status: "A",
  },
  {
    filename: "saklikent.png",
    description: "Canyon landscape",
    price: 5454,
    status: "A",
  },
  {
    filename: "sultanhali.png",
    description: "A breath of antiquity",
    price: 5555,
    status: "A",
  },
  {
    filename: "takelli.png",
    description: "Beautiful camels",
    price: 6006,
    status: "A",
  },
];

(async () => {
  try {
    await mongoose.connect(uri);
    console.log("MongoDB connected");

    await Gallery.deleteMany({});
    await Gallery.insertMany(images);

    console.log("Gallery data inserted successfully");
    await mongoose.connection.close();
  } catch (err) {
    console.error(err);
  }
})();
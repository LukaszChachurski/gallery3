const express = require("express");
const exphbs = require("express-handlebars");
const path = require("path");
const session = require("client-sessions");
const randomStr = require("randomstring");
const fs = require("fs");

require("./db");
const Gallery = require("./models/Gallery");

const app = express();
const PORT = process.env.PORT || 3000;

const DEFAULT_IMAGE = "isali.png";
const USER_FILE = path.join(__dirname, "data", "user.json");

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.engine(
  ".hbs",
  exphbs.engine({
    extname: ".hbs",
    defaultLayout: false,
  }),
);

app.set("view engine", ".hbs");
app.set("views", path.join(__dirname, "views"));

app.use(
  session({
    cookieName: "MySession",
    secret: randomStr.generate(),
    duration: 30 * 60 * 1000,
    activeDuration: 5 * 60 * 1000,
    httpOnly: true,
    secure: false,
    ephemeral: true,
  }),
);

function loadUsers() {
  return JSON.parse(fs.readFileSync(USER_FILE, "utf8"));
}

function saveUsers(users) {
  fs.writeFileSync(USER_FILE, JSON.stringify(users, null, 2), "utf8");
}

function prettyName(filename) {
  return path.parse(filename).name;
}

function buildSelectedInfo(image) {
  return {
    name: prettyName(image.filename),
    desc: image.description,
    price: `CAD ${image.price}`,
  };
}

async function getAvailableImages() {
  return Gallery.find({
    status: "A",
    filename: { $ne: DEFAULT_IMAGE },
  }).lean();
}

app.get("/", (req, res) => {
  res.redirect("/login");
});

app.get("/login", (req, res) => {
  if (req.MySession.user) {
    return res.redirect("/gallery");
  }

  res.render("login", {
    success: req.query.success || "",
  });
});

app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const users = loadUsers();

  if (!username || !password) {
    return res.render("login", {
      error: "Please enter username and password",
    });
  }

  if (!users[username]) {
    return res.render("login", {
      error: "Not a registered username",
    });
  }

  if (users[username] !== password) {
    return res.render("login", {
      error: "Invalid password",
    });
  }

  req.MySession.user = username;

  try {
    await Gallery.updateMany({}, { status: "A" });
  } catch (err) {
    console.error("Status reset error:", err);
  }

  res.redirect("/gallery");
});

app.get("/register", (req, res) => {
  if (req.MySession.user) {
    return res.redirect("/gallery");
  }

  res.render("register");
});

app.post("/register", (req, res) => {
  const { email, password, confirmPassword } = req.body;
  const users = loadUsers();

  if (!email || !password || !confirmPassword) {
    return res.render("register", {
      error: "Please fill in all fields",
    });
  }

  if (users[email]) {
    return res.render("register", {
      error: "Email already registered",
    });
  }

  if (password !== confirmPassword) {
    return res.render("register", {
      error: "Passwords do not match",
    });
  }

  users[email] = password;
  saveUsers(users);

  res.redirect("/login?success=Registration successful. Please log in.");
});

app.get("/logout", (req, res) => {
  req.MySession.reset();
  res.redirect("/login");
});

app.get("/gallery", async (req, res) => {
  if (!req.MySession.user) {
    return res.redirect("/login");
  }

  try {
    const images = await getAvailableImages();

    const selectedFilename = req.query.selected || "";
    let selectedImage = DEFAULT_IMAGE;
    let currentFilename = "";
    let selectedInfo = {
      name: "isali",
      desc: "",
      price: "",
    };

    if (selectedFilename) {
      const found = images.find((img) => img.filename === selectedFilename);
      if (found) {
        selectedImage = found.filename;
        currentFilename = found.filename;
        selectedInfo = buildSelectedInfo(found);
      }
    }

    res.render("index", {
      title: "Turkey at a Glance",
      images,
      selectedImage,
      selectedFilename: currentFilename,
      selectedInfo,
      username: req.MySession.user,
    });
  } catch (err) {
    console.error("GET /gallery error:", err);
    res.render("index", {
      title: "Turkey at a Glance",
      images: [],
      selectedImage: DEFAULT_IMAGE,
      selectedFilename: "",
      selectedInfo: {
        name: "isali",
        desc: "",
        price: "",
      },
      username: req.MySession.user,
    });
  }
});

app.post("/gallery", async (req, res) => {
  if (!req.MySession.user) {
    return res.redirect("/login");
  }

  try {
    const images = await getAvailableImages();

    const chosen = req.body.image || "";
    let selectedImage = DEFAULT_IMAGE;
    let currentFilename = "";
    let selectedInfo = {
      name: "isali",
      desc: "",
      price: "",
    };

    if (chosen) {
      const found = images.find((img) => img.filename === chosen);
      if (found) {
        selectedImage = found.filename;
        currentFilename = found.filename;
        selectedInfo = buildSelectedInfo(found);
      }
    }

    res.render("index", {
      title: "Turkey at a Glance",
      images,
      selectedImage,
      selectedFilename: currentFilename,
      selectedInfo,
      username: req.MySession.user,
    });
  } catch (err) {
    console.error("POST /gallery error:", err);
    res.redirect("/gallery");
  }
});

app.get("/order/:filename", async (req, res) => {
  if (!req.MySession.user) {
    return res.redirect("/login");
  }

  try {
    const image = await Gallery.findOne({
      filename: req.params.filename,
      status: "A",
    }).lean();

    if (!image) {
      return res.redirect("/gallery");
    }

    res.render("order", {
      title: "Turkey at a Glance",
      username: req.MySession.user,
      image,
      imageName: prettyName(image.filename),
      imagePrice: `CAD ${image.price}`,
      modalTitle: "",
      modalMessage: "",
      redirectTo: "",
    });
  } catch (err) {
    console.error("GET /order error:", err);
    res.redirect("/gallery");
  }
});

app.post("/purchase/:filename", async (req, res) => {
  if (!req.MySession.user) {
    return res.redirect("/login");
  }

  const { filename } = req.params;
  const { action } = req.body;

  try {
    const image = await Gallery.findOne({ filename }).lean();

    if (!image) {
      return res.redirect("/gallery");
    }

    if (action === "buy") {
      await Gallery.findOneAndUpdate({ filename }, { status: "S" });

      return res.render("order", {
        title: "Turkey at a Glance",
        username: req.MySession.user,
        image,
        imageName: prettyName(image.filename),
        imagePrice: `CAD ${image.price}`,
        modalTitle: req.MySession.user,
        modalMessage: "SOLD!!!",
        redirectTo: "/gallery",
      });
    }

    if (action === "cancel") {
      return res.render("order", {
        title: "Turkey at a Glance",
        username: req.MySession.user,
        image,
        imageName: prettyName(image.filename),
        imagePrice: `CAD ${image.price}`,
        modalTitle: req.MySession.user,
        modalMessage: "Maybe next time.",
        redirectTo: `/gallery?selected=${filename}`,
      });
    }

    res.redirect("/gallery");
  } catch (err) {
    console.error("POST /purchase error:", err);
    res.redirect("/gallery");
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
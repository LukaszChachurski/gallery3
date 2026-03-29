const express = require("express");
const path = require("path");
const Gallery = require("./models/Gallery");

const router = express.Router();

function prettyName(filename) {
  return path.parse(filename).name;
}

router.get("/order/:filename", async (req, res) => {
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

router.post("/purchase/:filename", async (req, res) => {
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

module.exports = router;
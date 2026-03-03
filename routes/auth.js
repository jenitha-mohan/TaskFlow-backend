const express = require("express");
const router = express.Router();

const { registerUser, loginUser ,getAllUsers} = require("../controllers/authController");
const authMiddleware = require("../middlewares/authMiddleware");


router.post("/register", registerUser);


router.post("/login", loginUser);
router.get("/users", authMiddleware, getAllUsers);

router.get("/me", authMiddleware, (req, res) => {
  res.json({
    message: "Authenticated user",
    user: req.userData,
  });
});

module.exports = router;

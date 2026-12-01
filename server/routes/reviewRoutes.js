const express = require("express");
const router = express.Router();

const {
  createReview,
  getProductReviews,
  getMyReviews,
  getSellerRating,
} = require("../controllers/reviewController");

const protect = require("../middleware/authMiddleware");

const {
  createReview,
  getProductReviews,
  getMyReviews,
} = require("../controllers/reviewController");

router.post("/", protect, createReview);
router.get("/my-reviews", protect, getMyReviews);
router.get("/product/:productId", getProductReviews);
router.get("/seller/:sellerId", getSellerRating);

module.exports = router;

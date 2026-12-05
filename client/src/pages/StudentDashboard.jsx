import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getMyTransactions,
  updateTransactionStatus,
  createReview,
  getMyReviews,
} from "../services/api";

function StudentDashboard() {
  const [transactions, setTransactions] = useState([]);
  const [reviewedTransactionIds, setReviewedTransactionIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const [reviewingId, setReviewingId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  const token = localStorage.getItem("token");
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");
  const currentUserId = currentUser?._id || currentUser?.id;

  const loadTransactions = useCallback(async () => {
    if (!token) {
      setError("Please log in to view your transactions.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [transactionData, reviewData] = await Promise.all([
        getMyTransactions(token),
        getMyReviews(token),
      ]);

      const allTransactions = transactionData.transactions || [];

      const myPurchases = allTransactions.filter((transaction) => {
        const buyerId = transaction.buyer?._id || transaction.buyer;
        return buyerId?.toString() === currentUserId?.toString();
      });

      setTransactions(myPurchases);

      setReviewedTransactionIds(
        (reviewData.reviews || [])
          .filter((review) => {
            const reviewerId = review.reviewer?._id || review.reviewer;
            return reviewerId?.toString() === currentUserId?.toString();
          })
          .map((review) => {
            const transactionId = review.transaction?._id || review.transaction;
            return transactionId?.toString();
          }),
      );
    } catch (err) {
      setError(err.message || "Unable to load transactions.");
    } finally {
      setLoading(false);
    }
  }, [token, currentUserId]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const handleStatusUpdate = async (transactionId, status) => {
    const action = status.toLowerCase();

    if (
      !window.confirm(`Are you sure you want to ${action} this transaction?`)
    ) {
      return;
    }

    try {
      setUpdatingId(transactionId);
      await updateTransactionStatus(transactionId, status, token);
      await loadTransactions();
    } catch (err) {
      setError(err.message || `Unable to ${action} transaction.`);
    } finally {
      setUpdatingId("");
    }
  };

  const handleSubmitReview = async (transactionId) => {
    setReviewError("");
    setReviewSuccess("");

    if (!rating || rating < 1 || rating > 5) {
      setReviewError("Please select a rating from 1 to 5.");
      return;
    }

    try {
      setUpdatingId(transactionId);

      await createReview(
        {
          transactionId,
          rating,
          comment: comment.trim(),
        },
        token,
      );

      setReviewedTransactionIds((previous) => [
        ...previous,
        transactionId.toString(),
      ]);

      setReviewingId("");
      setRating(5);
      setComment("");
      setReviewSuccess("Your review was submitted successfully.");
    } catch (err) {
      setReviewError(err.message || "Unable to submit review.");
    } finally {
      setUpdatingId("");
    }
  };

  const getPrice = (transaction) => {
    if (transaction.listingType === "Exchange") return "Exchange";

    return `₹${Number(transaction.agreedPrice || 0).toLocaleString("en-IN")}`;
  };

  return (
    <div className="container section student-dashboard">
      <div className="student-dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">YOUR ACTIVITY</span>
          <h1>My Purchases</h1>
          <p>Track your purchase, rental and exchange requests.</p>
        </div>

        <Link to="/marketplace" className="add-listing-btn">
          Explore Marketplace
        </Link>
      </div>

      {loading ? (
        <p className="dashboard-message">Loading your transactions...</p>
      ) : error ? (
        <div className="dashboard-error">
          <p>{error}</p>
          <button onClick={loadTransactions}>Try Again</button>
        </div>
      ) : transactions.length === 0 ? (
        <div className="empty-listings">
          <div className="empty-listings-icon">🛍️</div>
          <h2>No transactions yet</h2>
          <p>Your product requests will appear here.</p>
          <Link to="/marketplace" className="add-listing-btn">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="buyer-transactions-list">
          {transactions.map((transaction) => {
            const product = transaction.product;
            const isUpdating = updatingId === transaction._id;
            const hasReviewed = reviewedTransactionIds.includes(
              transaction._id.toString(),
            );

            return (
              <article className="buyer-transaction-card" key={transaction._id}>
                <div className="buyer-transaction-image">
                  {product?.images?.[0] ? (
                    <img src={product.images[0]} alt={product.title} />
                  ) : (
                    <span>📦</span>
                  )}
                </div>

                <div className="buyer-transaction-content">
                  <span className="seller-listing-category">
                    {transaction.listingType}
                  </span>

                  <h3>{product?.title || "Product unavailable"}</h3>

                  <p>Seller: {transaction.seller?.name || "Student Seller"}</p>

                  <strong>{getPrice(transaction)}</strong>

                  {transaction.listingType === "Rent" && (
                    <p>
                      Rental period:{" "}
                      {transaction.rentalStartDate
                        ? new Date(
                            transaction.rentalStartDate,
                          ).toLocaleDateString()
                        : "—"}{" "}
                      to{" "}
                      {transaction.rentalEndDate
                        ? new Date(
                            transaction.rentalEndDate,
                          ).toLocaleDateString()
                        : "—"}
                    </p>
                  )}

                  {transaction.listingType === "Exchange" && (
                    <p>Your offer: {transaction.exchangeDetails}</p>
                  )}

                  <span
                    className={`listing-status ${transaction.status.toLowerCase()}`}
                  >
                    {transaction.status}
                  </span>

                  <div className="buyer-transaction-actions">
                    {["Pending", "Accepted"].includes(transaction.status) && (
                      <button
                        className="reject-request-btn"
                        disabled={isUpdating}
                        onClick={() =>
                          handleStatusUpdate(transaction._id, "Cancelled")
                        }
                      >
                        Cancel Request
                      </button>
                    )}

                    {transaction.status === "Accepted" && (
                      <button
                        className="accept-request-btn"
                        disabled={isUpdating}
                        onClick={() =>
                          handleStatusUpdate(transaction._id, "Completed")
                        }
                      >
                        Mark Completed
                      </button>
                    )}

                    {product?._id && (
                      <Link to={`/product/${product._id}`}>View Product</Link>
                    )}
                  </div>

                  {transaction.status === "Completed" && (
                    <div className="transaction-review-area">
                      {hasReviewed ? (
                        <p className="review-submitted-message">
                          ★ You have already reviewed this transaction.
                        </p>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="open-review-btn"
                            onClick={() => {
                              setReviewingId(
                                reviewingId === transaction._id
                                  ? ""
                                  : transaction._id,
                              );
                              setReviewError("");
                              setReviewSuccess("");
                            }}
                          >
                            Write a Review
                          </button>

                          {reviewingId === transaction._id && (
                            <div className="transaction-review-form">
                              <h4>Rate Your Experience</h4>

                              <div className="review-rating-selector">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    type="button"
                                    key={star}
                                    className={star <= rating ? "selected" : ""}
                                    onClick={() => setRating(star)}
                                    aria-label={`Rate ${star} out of 5`}
                                  >
                                    ★
                                  </button>
                                ))}
                              </div>

                              <label htmlFor={`review-${transaction._id}`}>
                                Your feedback
                              </label>

                              <textarea
                                id={`review-${transaction._id}`}
                                value={comment}
                                onChange={(event) =>
                                  setComment(event.target.value)
                                }
                                maxLength={1000}
                                placeholder="Share your experience with this student..."
                              />

                              <small>{comment.length}/1000 characters</small>

                              {reviewError && (
                                <p className="review-error">{reviewError}</p>
                              )}

                              <button
                                type="button"
                                className="submit-review-btn"
                                disabled={isUpdating}
                                onClick={() =>
                                  handleSubmitReview(transaction._id)
                                }
                              >
                                {isUpdating ? "Submitting..." : "Submit Review"}
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {reviewSuccess && (
        <p className="review-success-message" role="status">
          {reviewSuccess}
        </p>
      )}
    </div>
  );
}

export default StudentDashboard;

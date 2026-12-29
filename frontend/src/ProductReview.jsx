import React, {
  useEffect,
  useState,
} from "react";

import "./ProductReview.css";

const API_BASE =
  "http://localhost:5000/api";

const ProductReview = ({
  orderId,
  productId,
  productName,
  onReviewSubmitted,
}) => {
  const [rating, setRating] =
    useState(0);

  const [hoverRating, setHoverRating] =
    useState(0);

  const [comment, setComment] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [checking, setChecking] =
    useState(true);

  const [reviewed, setReviewed] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  // ==========================================================
  // LOAD USER
  // ==========================================================

  const getUser = () => {
    try {
      const savedUser =
        localStorage.getItem("user");

      if (!savedUser) {
        return null;
      }

      return JSON.parse(
        savedUser
      );
    } catch (error) {
      console.error(
        "Unable to load user:",
        error
      );

      return null;
    }
  };

  // ==========================================================
  // CHECK WHETHER ALREADY REVIEWED
  // ==========================================================

  useEffect(() => {
    const checkReview =
      async () => {
        try {
          setChecking(true);

          const user =
            getUser();

          if (
            !user?.email ||
            !orderId ||
            !productId
          ) {
            setChecking(false);
            return;
          }

          const response =
            await fetch(
              `${API_BASE}/reviews/user/${encodeURIComponent(
                user.email
              )}`
            );

          const data =
            await response.json();

          if (!response.ok) {
            throw new Error(
              data.message ||
                "Unable to check reviews."
            );
          }

          const existingReview =
            Array.isArray(
              data.reviews
            )
              ? data.reviews.find(
                  (review) =>
                    String(
                      review.orderId
                    ) ===
                      String(
                        orderId
                      ) &&
                    String(
                      review.productId
                    ) ===
                      String(
                        productId
                      )
                )
              : null;

          if (existingReview) {
            setReviewed(true);
          }
        } catch (error) {
          console.error(
            "CHECK REVIEW ERROR:",
            error
          );
        } finally {
          setChecking(false);
        }
      };

    checkReview();
  }, [
    orderId,
    productId,
  ]);

  // ==========================================================
  // SUBMIT REVIEW
  // ==========================================================

  const handleSubmit =
    async (event) => {
      event.preventDefault();

      setError("");
      setSuccess("");

      const user =
        getUser();

      if (!user) {
        setError(
          "Please login before submitting a review."
        );
        return;
      }

      if (!rating) {
        setError(
          "Please select a rating."
        );
        return;
      }

      if (!orderId) {
        setError(
          "Order information is missing."
        );
        return;
      }

      if (!productId) {
        setError(
          "Product information is missing."
        );
        return;
      }

      try {
        setLoading(true);

        const response =
          await fetch(
            `${API_BASE}/reviews`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                orderId,

                productId,

                userId:
                  user._id ||
                  user.id ||
                  null,

                userEmail:
                  user.email,

                customerName:
                  user.fullName ||
                  user.name ||
                  "Customer",

                rating,

                comment:
                  comment.trim(),
              }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Unable to submit review."
          );
        }

        setReviewed(true);

        setSuccess(
          "Thank you! Your review has been submitted."
        );

        setRating(0);

        setComment("");

        if (
          onReviewSubmitted
        ) {
          onReviewSubmitted(
            data.review
          );
        }
      } catch (error) {
        console.error(
          "SUBMIT REVIEW ERROR:",
          error
        );

        setError(
          error.message ||
            "Unable to submit review."
        );
      } finally {
        setLoading(false);
      }
    };

  // ==========================================================
  // LOADING
  // ==========================================================

  if (checking) {
    return (
      <div className="product-review-box">
        Checking review...
      </div>
    );
  }

  // ==========================================================
  // ALREADY REVIEWED
  // ==========================================================

  if (reviewed) {
    return (
      <div className="product-review-box product-review-completed">
        <div className="product-review-completed-icon">
          ⭐
        </div>

        <div>
          <strong>
            Review Submitted
          </strong>

          <p>
            Thank you for reviewing{" "}
            {productName ||
              "this product"}!
          </p>
        </div>
      </div>
    );
  }

  // ==========================================================
  // FORM
  // ==========================================================

  return (
    <div className="product-review-box">
      <div className="product-review-heading">
        <h3>
          ⭐ Review Product
        </h3>

        <p>
          How was your experience with{" "}
          <strong>
            {productName ||
              "this product"}
          </strong>
          ?
        </p>
      </div>

      {error && (
        <div className="product-review-error">
          ⚠️ {error}
        </div>
      )}

      {success && (
        <div className="product-review-success">
          ✅ {success}
        </div>
      )}

      <form
        onSubmit={
          handleSubmit
        }
      >
        <div className="product-review-rating">
          <span>
            Your Rating
          </span>

          <div className="product-review-stars">
            {[1, 2, 3, 4, 5].map(
              (star) => (
                <button
                  key={star}
                  type="button"
                  className={
                    star <=
                    (hoverRating ||
                      rating)
                      ? "selected"
                      : ""
                  }
                  onMouseEnter={() =>
                    setHoverRating(
                      star
                    )
                  }
                  onMouseLeave={() =>
                    setHoverRating(
                      0
                    )
                  }
                  onClick={() =>
                    setRating(
                      star
                    )
                  }
                  aria-label={`Give ${star} star`}
                >
                  ★
                </button>
              )
            )}
          </div>

          {rating > 0 && (
            <span className="product-review-rating-text">
              {rating}/5
            </span>
          )}
        </div>

        <div className="product-review-comment">
          <label htmlFor="review-comment">
            Your Feedback
          </label>

          <textarea
            id="review-comment"
            value={comment}
            onChange={(event) =>
              setComment(
                event.target.value
              )
            }
            placeholder="Tell us about the product quality..."
            maxLength={1000}
            rows={4}
          />

          <small>
            {comment.length}/1000
          </small>
        </div>

        <button
          type="submit"
          className="product-review-submit"
          disabled={loading}
        >
          {loading
            ? "Submitting..."
            : "Submit Review"}
        </button>
      </form>
    </div>
  );
};

export default ProductReview;
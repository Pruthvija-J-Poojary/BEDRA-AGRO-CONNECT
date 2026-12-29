import React, {
  useCallback,
  useEffect,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import "./AdminProducts.css";

const API_BASE = "http://localhost:5000/api";
const SERVER_BASE = "http://localhost:5000";

// ============================================================
// GET PRODUCT IMAGE URL
// ============================================================

const getImageUrl = (product) => {
  const image =
    product?.image ||
    product?.imageUrl ||
    product?.productImage ||
    "";

  if (typeof image !== "string" || !image.trim()) {
    return "";
  }

  const cleanImage = image.trim();

  if (cleanImage.startsWith("data:image/")) {
    return cleanImage;
  }

  if (
    cleanImage.startsWith("http://") ||
    cleanImage.startsWith("https://")
  ) {
    return cleanImage;
  }

  return `${SERVER_BASE}${
    cleanImage.startsWith("/")
      ? cleanImage
      : `/${cleanImage}`
  }`;
};

// ============================================================
// COMPONENT
// ============================================================

function AdminProducts() {
  const navigate = useNavigate();

  // ==========================================================
  // STATE
  // ==========================================================

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");
  const [uploadingProductId, setUploadingProductId] =
    useState("");
  const [previewImage, setPreviewImage] = useState("");
  const [rejectProduct, setRejectProduct] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejecting, setRejecting] = useState(false);

  // ==========================================================
  // LOAD PRODUCTS
  // ==========================================================

  const loadProducts = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(
        `${API_BASE}/products/admin/all`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            `Server returned ${response.status}`
        );
      }

      const loadedProducts = Array.isArray(
        data.products
      )
        ? data.products
        : [];

      setProducts(loadedProducts);
    } catch (err) {
      console.error("LOAD PRODUCTS ERROR:", err);

      setError(
        err.message ||
          "Failed to fetch products. Make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  useEffect(() => {
    loadProducts();

    const handleFocus = () => {
      loadProducts();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadProducts]);

  // ==========================================================
  // APPROVE PRODUCT
  // ==========================================================

  const handleApprove = async (product) => {
    try {
      setActionLoading(product._id);
      setError("");

      const response = await fetch(
        `${API_BASE}/products/admin/${product._id}/approve`,
        {
          method: "PATCH",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to approve product."
        );
      }

      setProducts((currentProducts) =>
        currentProducts.map((item) =>
          item._id === product._id
            ? data.product || item
            : item
        )
      );
    } catch (err) {
      console.error("APPROVE ERROR:", err);

      setError(
        err.message || "Failed to approve product."
      );
    } finally {
      setActionLoading("");
    }
  };

  // ==========================================================
  // OPEN REJECT MODAL
  // ==========================================================

  const openRejectModal = (product) => {
    setRejectProduct(product);
    setRejectionReason("");
    setError("");
  };

  // ==========================================================
  // CLOSE REJECT MODAL
  // ==========================================================

  const closeRejectModal = () => {
    if (rejecting) {
      return;
    }

    setRejectProduct(null);
    setRejectionReason("");
  };

  // ==========================================================
  // REJECT PRODUCT
  // ==========================================================

  const handleReject = async () => {
    if (!rejectProduct) {
      return;
    }

    try {
      setRejecting(true);
      setError("");

      const reason =
        rejectionReason.trim() ||
        "Product rejected by admin.";

      const response = await fetch(
        `${API_BASE}/products/admin/${rejectProduct._id}/reject`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            reason,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to reject product."
        );
      }

      setProducts((currentProducts) =>
        currentProducts.map((item) =>
          item._id === rejectProduct._id
            ? data.product || item
            : item
        )
      );

      setRejectProduct(null);
      setRejectionReason("");
    } catch (err) {
      console.error("REJECT ERROR:", err);

      setError(
        err.message || "Failed to reject product."
      );
    } finally {
      setRejecting(false);
    }
  };

  // ==========================================================
  // IMAGE UPLOAD
  // ==========================================================

  const handleImageUpload = async (
    productId,
    file
  ) => {
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      return;
    }

    try {
      setError("");
      setUploadingProductId(productId);

      const formData = new FormData();

      formData.append("image", file);

      const response = await fetch(
        `${API_BASE}/products/admin/${productId}/image`,
        {
          method: "PATCH",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to upload image."
        );
      }

      if (data.product) {
        setProducts((currentProducts) =>
          currentProducts.map((product) =>
            product._id === productId
              ? data.product
              : product
          )
        );
      } else {
        await loadProducts();
      }
    } catch (err) {
      console.error("IMAGE UPLOAD ERROR:", err);

      setError(
        err.message || "Failed to upload image."
      );
    } finally {
      setUploadingProductId("");
    }
  };

  // ==========================================================
  // DELETE PRODUCT
  // ==========================================================

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Delete "${product.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(product._id);
      setError("");

      const response = await fetch(
        `${API_BASE}/products/admin/${product._id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete product."
        );
      }

      setProducts((currentProducts) =>
        currentProducts.filter(
          (item) => item._id !== product._id
        )
      );
    } catch (err) {
      console.error("DELETE ERROR:", err);

      setError(
        err.message || "Failed to delete product."
      );
    } finally {
      setActionLoading("");
    }
  };

  // ==========================================================
  // LOGOUT
  // ==========================================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    localStorage.removeItem("admin_logged_in");

    navigate("/");
  };

  // ==========================================================
  // STOCK STATUS
  // ==========================================================

  const getStockStatus = (stock) => {
    const numericStock = Number(stock || 0);

    if (numericStock <= 0) {
      return {
        text: "Out of Stock",
        className: "out-stock",
      };
    }

    if (numericStock <= 10) {
      return {
        text: "Low Stock",
        className: "low-stock",
      };
    }

    return {
      text: "In Stock",
      className: "in-stock",
    };
  };

  // ==========================================================
  // COUNTS
  // ==========================================================

  const totalProducts = products.length;

  const pendingProducts = products.filter(
    (product) =>
      product.approvalStatus === "pending"
  ).length;

  const approvedProducts = products.filter(
    (product) =>
      product.approvalStatus === "approved"
  ).length;

  const rejectedProducts = products.filter(
    (product) =>
      product.approvalStatus === "rejected"
  ).length;

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <div className="admin-products-page">

        <aside className="admin-sidebar">

          <div className="admin-brand">
            

            <div>
              <h2>BEDRA</h2>
              <span>FARM HUB</span>
            </div>
          </div>

        </aside>

        <main className="admin-main">

          <div className="admin-products-loading">

            <div className="loading-spinner" />

            <h2>Loading Products</h2>

            <p>Please wait...</p>

          </div>

        </main>

      </div>
    );
  }

  // ==========================================================
  // MAIN UI
  // ==========================================================

  return (
    <div className="admin-products-page">

      {/* SIDEBAR */}

      <aside className="admin-sidebar">

        <div className="admin-brand">

          <div className="admin-brand-icon">
            B
          </div>

          <div>
            <h2>BEDRA</h2>
            <span>FARM HUB</span>
          </div>

        </div>

        <nav className="admin-navigation">

          <button
            type="button"
            onClick={() =>
              navigate("/admin-dashboard")
            }
          >
            

            <span>Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() =>
              navigate("/total-users")
            }
          >
          

            <span>Users</span>
          </button>

          <button
            type="button"
            onClick={() =>
              navigate("/total-farmers")
            }
          >
           

            <span>Farmers</span>
          </button>

          <button
            type="button"
            className="active"
          >
            

            <span>Products</span>
          </button>

          <button
            type="button"
            onClick={() =>
              navigate("/orders")
            }
          >
            

            <span>Orders</span>
          </button>

          <button
            type="button"
            onClick={() =>
              navigate("/reports")
            }
          >
            

            <span>Reports</span>
          </button>

        </nav>

        <div className="sidebar-bottom">

          <button
            type="button"
            className="help-button"
            onClick={() =>
              alert(
                "Admin can approve, reject, delete products and upload product images."
              )
            }
          >
            <span>Help</span>
          </button>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            <span>Logout</span>
          </button>

        </div>

      </aside>

      {/* MAIN */}

      <main className="admin-main">

        <header className="admin-products-header">

          <div>

            <span className="header-label">
              PRODUCT MANAGEMENT
            </span>

            <h1>Products</h1>

            <p>
              Manage products submitted by
              farmers and review their approval
              status.
            </p>

          </div>

          <button
            type="button"
            className="admin-refresh-button"
            onClick={loadProducts}
          >
            Refresh
          </button>

        </header>

        {/* ERROR */}

        {error && (
          <div className="admin-products-error">

            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
            >
              Close
            </button>

          </div>
        )}

        {/* SUMMARY */}

        <section className="admin-summary-grid">

          <div className="admin-summary-card">

            <div className="summary-icon">
              P
            </div>

            <div>
              <span>Total Products</span>
              <strong>{totalProducts}</strong>
            </div>

          </div>

          <div className="admin-summary-card">

            <div className="summary-icon">
              P
            </div>

            <div>
              <span>Pending</span>
              <strong>{pendingProducts}</strong>
            </div>

          </div>

          <div className="admin-summary-card">

            <div className="summary-icon">
              A
            </div>

            <div>
              <span>Approved</span>
              <strong>{approvedProducts}</strong>
            </div>

          </div>

          <div className="admin-summary-card">

            <div className="summary-icon">
              R
            </div>

            <div>
              <span>Rejected</span>
              <strong>{rejectedProducts}</strong>
            </div>

          </div>

        </section>

        {/* PRODUCTS */}

        <section>

          <div className="products-section-header">

            <div>

              <span>
                FARMER SUBMISSIONS
              </span>

              <h2>All Products</h2>

              <p>
                Review and manage products
                submitted by farmers.
              </p>

            </div>

          </div>

          {products.length === 0 ? (

            <div className="admin-products-empty">

              <div className="empty-icon">
                P
              </div>

              <h2>No Products Found</h2>

              <p>
                Products submitted by farmers
                will appear here.
              </p>

            </div>

          ) : (

            <div className="admin-products-grid">

              {products.map((product) => {

                const stockStatus =
                  getStockStatus(
                    product.stock
                  );

                const imageUrl =
                  getImageUrl(product);

                const uploading =
                  uploadingProductId ===
                  product._id;

                const processing =
                  actionLoading ===
                  product._id;

                return (
                  <article
                    className="admin-product-card"
                    key={product._id}
                  >

                    {/* PRODUCT IMAGE */}

                    <div className="admin-product-image">

                      {imageUrl ? (

                        <button
                          type="button"
                          className="product-image-button"
                          onClick={() =>
                            setPreviewImage(
                              imageUrl
                            )
                          }
                        >
                          <img
                            src={imageUrl}
                            alt={product.name}
                            onError={(event) => {
                              event.currentTarget.style.display =
                                "none";
                            }}
                          />
                        </button>

                      ) : (

                        <div className="no-product-image">

                          <span className="no-image-letter">
                            {product.name
                              ? product.name
                                  .charAt(0)
                                  .toUpperCase()
                              : "P"}
                          </span>

                          <small>
                            No image
                          </small>

                        </div>

                      )}

                      {product.submissionMethod ===
                        "scanner" && (
                        <div className="scanner-badge">
                          SCANNER
                        </div>
                      )}

                      {imageUrl &&
                        product.submissionMethod ===
                          "scanner" && (
                          <div className="image-source-badge">
                            Farmer Image
                          </div>
                        )}

                      <div
                        className={`image-status-badge ${
                          product.approvalStatus ||
                          "pending"
                        }`}
                      >
                        {product.approvalStatus ===
                          "approved" &&
                          "Approved"}

                        {product.approvalStatus ===
                          "pending" &&
                          "Pending"}

                        {product.approvalStatus ===
                          "rejected" &&
                          "Rejected"}
                      </div>

                    </div>

                    {/* PRODUCT CONTENT */}

                    <div className="admin-product-content">

                      <div className="admin-product-title-row">

                        <div>

                          <span className="admin-product-icon">
                            {product.name
                              ? product.name
                                  .charAt(0)
                                  .toUpperCase()
                              : "P"}
                          </span>

                          <h2>
                            {product.name}
                          </h2>

                        </div>

                      </div>

                      {/* PRODUCT INFO */}

                      <div className="admin-product-info">

                        <div>
                          <span>Category</span>

                          <strong>
                            {product.category ||
                              "Other"}
                          </strong>
                        </div>

                        <div>
                          <span>Price</span>

                          <strong>
                            ₹
                            {Number(
                              product.price || 0
                            ).toFixed(2)}
                            {" / "}
                            {product.unit || "kg"}
                          </strong>
                        </div>

                        <div>
                          <span>Stock</span>

                          <strong>
                            {product.stock ?? 0}{" "}
                            {product.unit || "kg"}
                          </strong>
                        </div>

                      </div>

                      {/* STOCK */}

                      <div className="stock-status-row">

                        <span>
                          Stock Status
                        </span>

                        <span
                          className={`stock-badge ${stockStatus.className}`}
                        >
                          {stockStatus.text}
                        </span>

                      </div>

                      {/* FARMER */}

                      <div className="admin-farmer-box">

                        <strong>
                          Farmer Details
                        </strong>

                        <p>
                          {product.farmerName ||
                            "Farmer"}
                        </p>

                        {product.farmName && (
                          <span>
                            {product.farmName}
                          </span>
                        )}

                        <span>
                          {product.farmerEmail ||
                            "Email unavailable"}
                        </span>

                      </div>

                      {/* SCANNER NOTICE */}

                      {product.submissionMethod ===
                        "scanner" && (
                        <div className="admin-scan-notice">

                          This product was
                          submitted using the
                          farmer product scanner.

                          {imageUrl
                            ? " The scanned image is available above."
                            : " No scanned image was stored."}

                        </div>
                      )}

                      {/* REJECTION */}

                      {product.rejectionReason && (
                        <div className="rejection-box">

                          <strong>
                            Rejection Reason
                          </strong>

                          <p>
                            {product.rejectionReason}
                          </p>

                        </div>
                      )}

                      {/* IMAGE UPLOAD */}

                      <label
                        className={`admin-image-upload ${
                          uploading
                            ? "uploading"
                            : ""
                        }`}
                      >

                        <span>
                          {uploading
                            ? "Uploading..."
                            : imageUrl
                            ? "Change Product Image"
                            : "Add Product Image"}
                        </span>

                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/*"
                          disabled={uploading}
                          onChange={(event) => {

                            const file =
                              event.target
                                .files?.[0];

                            handleImageUpload(
                              product._id,
                              file
                            );

                            event.target.value =
                              "";

                          }}
                        />

                      </label>

                      <small className="image-help-text">
                        JPG, PNG or WEBP • Maximum
                        5 MB
                      </small>

                      {/* ACTIONS */}

                      <div className="admin-product-actions">

                        {product.approvalStatus !==
                          "approved" && (
                          <button
                            type="button"
                            className="approve-button"
                            disabled={processing}
                            onClick={() =>
                              handleApprove(
                                product
                              )
                            }
                          >
                            {processing
                              ? "Processing..."
                              : "Approve"}
                          </button>
                        )}

                        {product.approvalStatus !==
                          "rejected" && (
                          <button
                            type="button"
                            className="reject-button"
                            disabled={processing}
                            onClick={() =>
                              openRejectModal(
                                product
                              )
                            }
                          >
                            Reject
                          </button>
                        )}

                      </div>

                      <button
                        type="button"
                        className="delete-product-button"
                        disabled={processing}
                        onClick={() =>
                          handleDelete(product)
                        }
                      >
                        Delete Product
                      </button>

                    </div>

                  </article>
                );
              })}

            </div>
          )}

        </section>

      </main>

      {/* IMAGE PREVIEW */}

      {previewImage && (
        <div
          className="image-preview-overlay"
          onClick={() =>
            setPreviewImage("")
          }
        >

          <div
            className="image-preview-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <button
              type="button"
              className="close-preview"
              onClick={() =>
                setPreviewImage("")
              }
            >
              Close
            </button>

            <img
              src={previewImage}
              alt="Product preview"
            />

          </div>

        </div>
      )}

      {/* REJECTION MODAL */}

      {rejectProduct && (
        <div
          className="reject-modal-overlay"
          onClick={closeRejectModal}
        >

          <div
            className="reject-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <h2>Reject Product</h2>

            <p>
              Enter the reason for rejecting{" "}
              <strong>
                {rejectProduct.name}
              </strong>
              .
            </p>

            <textarea
              value={rejectionReason}
              onChange={(event) =>
                setRejectionReason(
                  event.target.value
                )
              }
              placeholder="Enter rejection reason..."
              disabled={rejecting}
            />

            <div className="reject-modal-actions">

              <button
                type="button"
                onClick={closeRejectModal}
                disabled={rejecting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="reject-confirm-button"
                onClick={handleReject}
                disabled={rejecting}
              >
                {rejecting
                  ? "Rejecting..."
                  : "Reject Product"}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default AdminProducts;
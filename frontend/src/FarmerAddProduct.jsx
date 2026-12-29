import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import "./FarmerAddProduct.css";

// ============================================================
// API
// ============================================================

const API_BASE = "http://localhost:5000/api";

// ============================================================
// DEFAULT FARMER
// ============================================================

const DEFAULT_FARMER = {
  id: "",
  fullName: "Farmer",
  farmName: "My Farm",
  email: "",
  phone: "",
};

// ============================================================
// PRODUCT CATEGORIES
// ============================================================

const CATEGORIES = [
  "Fresh Vegetables",
  "Fresh Fruits",
  "Dairy Products",
  "Organic Products",
  "Grains",
  "Other",
];

// ============================================================
// UNITS
// ============================================================

const UNITS = [
  "kg",
  "gram",
  "litre",
  "ml",
  "piece",
  "dozen",
  "packet",
];

// ============================================================
// FARMER ADD PRODUCT
// ============================================================

const FarmerAddProduct = () => {
  const navigate = useNavigate();

  // ==========================================================
  // REFS
  // ==========================================================

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  // ==========================================================
  // FARMER DATA
  // ==========================================================

  const [farmerData, setFarmerData] =
    useState(DEFAULT_FARMER);

  // ==========================================================
  // CAMERA
  // ==========================================================

  const [cameraOpen, setCameraOpen] =
    useState(false);

  const [capturedImage, setCapturedImage] =
    useState("");

  const [cameraError, setCameraError] =
    useState("");

  // ==========================================================
  // PRODUCT
  // ==========================================================

  const [product, setProduct] = useState({
    name: "",
    category: "Fresh Vegetables",
    price: "",
    unit: "kg",
    stock: "",
  });

  // ==========================================================
  // UI STATES
  // ==========================================================

  const [submitting, setSubmitting] =
    useState(false);

  const [successMessage, setSuccessMessage] =
    useState("");

  const [errorMessage, setErrorMessage] =
    useState("");

  // ==========================================================
  // LOAD FARMER DATA
  // ==========================================================

  const loadFarmerData = useCallback(() => {
    const savedFarmer =
      localStorage.getItem("farmer");

    if (!savedFarmer) {
      setFarmerData(DEFAULT_FARMER);
      return;
    }

    try {
      const farmer =
        JSON.parse(savedFarmer);

      setFarmerData({
        id:
          farmer.id ||
          farmer._id ||
          "",

        fullName:
          farmer.fullName ||
          farmer.name ||
          "Farmer",

        farmName:
          farmer.farmName ||
          farmer.farm ||
          "My Farm",

        email:
          farmer.email ||
          "",

        phone:
          farmer.phone ||
          "",
      });
    } catch (error) {
      console.error(
        "Error loading farmer data:",
        error
      );

      setFarmerData(DEFAULT_FARMER);
    }
  }, []);

  // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  useEffect(() => {
    loadFarmerData();
  }, [loadFarmerData]);

  // ==========================================================
  // STOP CAMERA
  // ==========================================================

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current
        .getTracks()
        .forEach((track) => {
          track.stop();
        });

      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraOpen(false);
  }, []);

  // ==========================================================
  // CLEAN CAMERA ON UNMOUNT
  // ==========================================================

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current
          .getTracks()
          .forEach((track) => {
            track.stop();
          });

        streamRef.current = null;
      }
    };
  }, []);

  // ==========================================================
  // OPEN CAMERA
  // ==========================================================

  const openCamera = async () => {
    setCameraError("");
    setErrorMessage("");
    setSuccessMessage("");

    if (
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraError(
        "Camera is not supported by this browser."
      );

      return;
    }

    try {
      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: {
              ideal: "environment",
            },
          },
          audio: false,
        });

      streamRef.current = stream;

      setCameraOpen(true);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject =
            stream;

          videoRef.current
            .play()
            .catch((error) => {
              console.error(
                "Video play error:",
                error
              );
            });
        }
      }, 100);
    } catch (error) {
      console.error(
        "Camera error:",
        error
      );

      setCameraError(
        "Unable to access camera. Please allow camera permission and try again."
      );
    }
  };

  // ==========================================================
  // CAPTURE IMAGE
  // ==========================================================

  const captureImage = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) {
      setCameraError(
        "Camera is not ready."
      );

      return;
    }

    if (
      video.videoWidth === 0 ||
      video.videoHeight === 0
    ) {
      setCameraError(
        "Camera image is not ready yet. Please wait a moment."
      );

      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context =
      canvas.getContext("2d");

    if (!context) {
      setCameraError(
        "Unable to capture camera image."
      );

      return;
    }

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    const image =
      canvas.toDataURL(
        "image/jpeg",
        0.75
      );

    setCapturedImage(image);

    stopCamera();

    setCameraError("");
  };

  // ==========================================================
  // RETAKE IMAGE
  // ==========================================================

  const retakeImage = () => {
    setCapturedImage("");
    setErrorMessage("");
    setSuccessMessage("");

    openCamera();
  };

  // ==========================================================
  // PRODUCT INPUT CHANGE
  // ==========================================================

  const handleProductChange = (
    event
  ) => {
    const {
      name,
      value,
    } = event.target;

    setProduct((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  // ==========================================================
  // SUBMIT PRODUCT
  // ==========================================================

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    // --------------------------------------------------------
    // VALIDATION
    // --------------------------------------------------------

    if (!farmerData.email) {
      setErrorMessage(
        "Farmer email is not available. Please login again."
      );

      return;
    }

    if (!product.name.trim()) {
      setErrorMessage(
        "Please enter the product name."
      );

      return;
    }

    if (!product.category) {
      setErrorMessage(
        "Please select a product category."
      );

      return;
    }

    if (
      product.price === "" ||
      Number(product.price) < 0
    ) {
      setErrorMessage(
        "Please enter a valid product price."
      );

      return;
    }

    if (
      product.stock === "" ||
      Number(product.stock) < 0
    ) {
      setErrorMessage(
        "Please enter a valid stock quantity."
      );

      return;
    }

    if (!capturedImage) {
      setErrorMessage(
        "Please capture a product image before submitting."
      );

      return;
    }

    // --------------------------------------------------------
    // PRODUCT DATA
    // --------------------------------------------------------

    const productData = {
      name: product.name.trim(),

      category:
        product.category,

      price:
        Number(product.price),

      unit:
        product.unit,

      stock:
        Number(product.stock),

      farmerName:
        farmerData.fullName,

      farmName:
        farmerData.farmName,

      farmerEmail:
        farmerData.email,

      image:
        capturedImage,

      submissionMethod:
        "scanner",

      approvalStatus:
        "pending",
    };

    // --------------------------------------------------------
    // SEND TO BACKEND
    // --------------------------------------------------------

    try {
      setSubmitting(true);

      const response =
        await fetch(
          `${API_BASE}/products`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify(
                productData
              ),
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Unable to submit product."
        );
      }

      // ------------------------------------------------------
      // SUCCESS
      // ------------------------------------------------------

      setSuccessMessage(
        "Product submitted successfully! It is now waiting for admin approval."
      );

      setProduct({
        name: "",
        category:
          "Fresh Vegetables",
        price: "",
        unit: "kg",
        stock: "",
      });

      setCapturedImage("");
      setCameraError("");

    } catch (error) {
      console.error(
        "Product submission error:",
        error
      );

      setErrorMessage(
        error.message ||
          "Unable to submit product. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================================
  // MENU ITEMS
  // ==========================================================

  const menuItems = [
    {
      name: "Dashboard",
      path: "/farmer-dashboard",
    },
    {
      name: "Products",
      path: "/farmer-products",
    },
    {
      name: "Orders",
      path: "/farmer-orders",
    },
    {
      name: "Revenue",
      path: "/farmer-revenue",
    },
    {
      name: "Profile",
      path: "/farmer-profile",
    },
  ];

  // ==========================================================
  // MENU NAVIGATION
  // ==========================================================

  const handleMenuClick = (
    item
  ) => {
    navigate(item.path);
  };

  // ==========================================================
  // PROFILE
  // ==========================================================

  const handleProfile = () => {
    navigate(
      "/farmer-profile"
    );
  };

  // ==========================================================
  // LOGOUT
  // ==========================================================

  const handleLogout = () => {
    stopCamera();

    localStorage.removeItem(
      "farmerToken"
    );

    localStorage.removeItem(
      "farmer"
    );

    localStorage.removeItem(
      "farmer_logged_in"
    );

    localStorage.removeItem(
      "token"
    );

    navigate(
      "/farmer-login",
      {
        replace: true,
      }
    );
  };

  // ==========================================================
  // SUPPORT
  // ==========================================================

  const handleSupport = () => {
    alert(
      "For support, please contact:\n\n" +
        "info@bedrafarmhub.com\n" +
        "+91 9876543210"
    );
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="farmerAddProductPage">

      {/* ====================================================
          SIDEBAR
      ==================================================== */}

      <aside className="farmerSidebar">

        {/* LOGO */}

        <div className="farmerLogo">

          <div className="farmerLogoIcon">
            B
          </div>

          <div className="farmerLogoText">

            <h2>
              Bedra Agro
            </h2>

            <span>
              CONNECT
            </span>

          </div>

        </div>

        {/* FARMER MINI PROFILE */}

        <div className="farmerMiniProfile">

          <div className="farmerAvatar">
            F
          </div>

          <div className="farmerMiniInfo">

            <h3>
              {farmerData.fullName}
            </h3>

            <p>
              {farmerData.farmName}
            </p>

          </div>

        </div>

        {/* NAVIGATION */}

        <nav className="farmerNavigation">

          <p className="navigationTitle">
            MAIN MENU
          </p>

          {menuItems.map(
            (item) => (
              <button
                key={item.name}
                type="button"
                className="farmerNavItem"
                onClick={() =>
                  handleMenuClick(
                    item
                  )
                }
              >

                <span
                  className={`-${item.name.toLowerCase()}`}
                  aria-hidden="true"
                />

                <span className="farmerNavText">
                  {item.name}
                </span>

              </button>
            )
          )}

        </nav>

        {/* SIDEBAR BOTTOM */}

        <div className="sidebarBottom">

          <button
            type="button"
            className="farmerNavItem helpItem"
            onClick={
              handleSupport
            }
          >

            

            <span className="farmerNavText">
              Help &amp; Support
            </span>

          </button>

          <button
            type="button"
            className="logoutButton"
            onClick={
              handleLogout
            }
          >

            

            <span>
              Logout
            </span>

          </button>

        </div>

      </aside>

      {/* ====================================================
          MAIN CONTENT
      ==================================================== */}

      <main className="farmerMain">

        {/* HEADER */}

        <header className="farmerHeader">

          <div className="headerLeft">

            <p className="welcomeText">
              Welcome back
            </p>

            <h1>
              Add New Product
            </h1>

            <p className="headerDescription">
              Capture your product image
              and submit the product for
              admin approval.
            </p>

          </div>

          <div className="headerRight">

            <button
              type="button"
              className="headerProfile"
              onClick={
                handleProfile
              }
            >

              <div className="headerAvatar">
                F
              </div>

              <div className="headerProfileInfo">

                <strong>
                  {farmerData.fullName}
                </strong>

                <span>
                  {farmerData.farmName}
                </span>

              </div>

              <span className="profileArrow">
                ›
              </span>

            </button>

          </div>

        </header>

        {/* ==================================================
            PAGE CONTENT
        ================================================== */}

        <div className="farmerContent">

          {/* PAGE TITLE */}

          <div className="pageTitleSection">

            <div>

              <span className="sectionLabel">
                PRODUCT MANAGEMENT
              </span>

              <h2>
                Add Product
              </h2>

              <p>
                Add a new farm product
                using the product scanner.
              </p>

            </div>

          </div>

          {/* =================================================
              MAIN GRID
          ================================================= */}

          <div className="addProductGrid">

            {/* =================================================
                LEFT - SCANNER
            ================================================= */}

            <section className="scannerCard">

              <div className="cardHeader">

                <div>

                  <span className="cardLabel">
                    PRODUCT SCANNER
                  </span>

                  <h2>
                    Product Image
                  </h2>

                  <p>
                    Capture a clear image
                    of your product.
                  </p>

                </div>

                <div
                  className="cameraIcon"
                  aria-hidden="true"
                />

              </div>

              {/* CAMERA EMPTY */}

              {!cameraOpen &&
              !capturedImage && (
                <div className="cameraEmpty">

                  <div
                    className="cameraEmptyIcon"
                    aria-hidden="true"
                  />

                  <h3>
                    No product image
                  </h3>

                  <p>
                    Open your camera
                    and capture the
                    product image.
                  </p>

                  <button
                    type="button"
                    className="cameraButton"
                    onClick={
                      openCamera
                    }
                  >
                    <span
                      className="buttonCameraIcon"
                      aria-hidden="true"
                    />
                    <span>
                      Open Camera
                    </span>
                  </button>

                </div>
              )}

              {/* LIVE CAMERA */}

              {cameraOpen && (
                <div className="cameraArea">

                  <video
                    ref={videoRef}
                    className="cameraVideo"
                    autoPlay
                    muted
                    playsInline
                  />

                  <div className="cameraControls">

                    <button
                      type="button"
                      className="captureButton"
                      onClick={
                        captureImage
                      }
                    >
                      <span
                        className="buttonCaptureIcon"
                        aria-hidden="true"
                      />
                      <span>
                        Capture Image
                      </span>
                    </button>

                    <button
                      type="button"
                      className="cancelCameraButton"
                      onClick={
                        stopCamera
                      }
                    >
                      Cancel
                    </button>

                  </div>

                </div>
              )}

              {/* CAPTURED IMAGE */}

              {capturedImage && (
                <div className="capturedArea">

                  <div className="imagePreviewWrapper">

                    <img
                      src={
                        capturedImage
                      }
                      alt="Captured product"
                      className="capturedImage"
                    />

                    <span className="imageSuccessBadge">
                      Image Captured
                    </span>

                  </div>

                  <button
                    type="button"
                    className="retakeButton"
                    onClick={
                      retakeImage
                    }
                  >
                    <span
                      className="retakeIcon"
                      aria-hidden="true"
                    />
                    <span>
                       Retake Image
                    </span>
                  </button>

                </div>
              )}

              {/* CAMERA ERROR */}

              {cameraError && (
                <div className="cameraError">
                  <span
                    className="errorIcon"
                    aria-hidden="true"
                  />
                  <span>
                    {cameraError}
                  </span>
                </div>
              )}

              {/* HIDDEN CANVAS */}

              <canvas
                ref={canvasRef}
                className="hiddenCanvas"
              />

            </section>

            {/* =================================================
                RIGHT - PRODUCT DETAILS
            ================================================= */}

            <section className="productDetailsCard">

              <div className="cardHeader">

                <div>

                  <span className="cardLabel">
                    PRODUCT DETAILS
                  </span>

                  <h2>
                    Product Information
                  </h2>

                  <p>
                    Enter the details
                    of your product.
                  </p>

                </div>

                <div
                  className="detailsIcon"
                  aria-hidden="true"
                />

              </div>

              <form
                className="productForm"
                onSubmit={
                  handleSubmit
                }
              >

                {/* PRODUCT NAME */}

                <div className="formGroup">

                  <label htmlFor="productName">
                    Product Name
                  </label>

                  <input
                    id="productName"
                    type="text"
                    name="name"
                    value={
                      product.name
                    }
                    onChange={
                      handleProductChange
                    }
                    placeholder="Example: Fresh Tomatoes"
                    disabled={
                      submitting
                    }
                  />

                </div>

                {/* CATEGORY */}

                <div className="formGroup">

                  <label htmlFor="productCategory">
                    Category
                  </label>

                  <select
                    id="productCategory"
                    name="category"
                    value={
                      product.category
                    }
                    onChange={
                      handleProductChange
                    }
                    disabled={
                      submitting
                    }
                  >

                    {CATEGORIES.map(
                      (category) => (
                        <option
                          key={
                            category
                          }
                          value={
                            category
                          }
                        >
                          {category}
                        </option>
                      )
                    )}

                  </select>

                </div>

                {/* PRICE + UNIT */}

                <div className="formRow">

                  <div className="formGroup">

                    <label htmlFor="productPrice">
                      Price
                    </label>

                    <div className="inputWithSymbol">

                      <span>
                        ₹
                      </span>

                      <input
                        id="productPrice"
                        type="number"
                        name="price"
                        min="0"
                        step="0.01"
                        value={
                          product.price
                        }
                        onChange={
                          handleProductChange
                        }
                        placeholder="0"
                        disabled={
                          submitting
                        }
                      />

                    </div>

                  </div>

                  <div className="formGroup">

                    <label htmlFor="productUnit">
                      Unit
                    </label>

                    <select
                      id="productUnit"
                      name="unit"
                      value={
                        product.unit
                      }
                      onChange={
                        handleProductChange
                      }
                      disabled={
                        submitting
                      }
                    >

                      {UNITS.map(
                        (unit) => (
                          <option
                            key={unit}
                            value={unit}
                          >
                            {unit}
                          </option>
                        )
                      )}

                    </select>

                  </div>

                </div>

                {/* STOCK */}

                <div className="formGroup">

                  <label htmlFor="productStock">
                    Available Stock
                  </label>

                  <input
                    id="productStock"
                    type="number"
                    name="stock"
                    min="0"
                    step="0.01"
                    value={
                      product.stock
                    }
                    onChange={
                      handleProductChange
                    }
                    placeholder="Enter available stock"
                    disabled={
                      submitting
                    }
                  />

                </div>

                {/* FARMER INFORMATION */}

                <div className="farmerInformationBox">

                  <div className="informationHeader">

                    <span
                      className="farmerInfoIcon"
                      aria-hidden="true"
                    />

                    <strong>
                      Farmer Information
                    </strong>

                  </div>

                  <div className="informationGrid">

                    <div>
                      <span>
                        Farmer
                      </span>

                      <strong>
                        {
                          farmerData.fullName
                        }
                      </strong>
                    </div>

                    <div>
                      <span>
                        Farm
                      </span>

                      <strong>
                        {
                          farmerData.farmName
                        }
                      </strong>
                    </div>

                    <div>
                      <span>
                        Email
                      </span>

                      <strong>
                        {
                          farmerData.email ||
                          "Not available"
                        }
                      </strong>
                    </div>

                    <div>
                      <span>
                        Phone
                      </span>

                      <strong>
                        {
                          farmerData.phone ||
                          "Not provided"
                        }
                      </strong>
                    </div>

                  </div>

                </div>

                {/* APPROVAL INFO */}

                <div className="approvalNotice">

                  <span
                    className="approvalIcon"
                    aria-hidden="true"
                  />

                  <div>

                    <strong>
                      Admin Approval Required
                    </strong>

                    <p>
                      Your product will be
                      stored in the system
                      with <b>Pending</b>{" "}
                      status. It will appear
                      in the customer store
                      only after admin approval.
                    </p>

                  </div>

                </div>

                {/* ERROR */}

                {errorMessage && (
                  <div
                    className="formError"
                    role="alert"
                  >
                    <span
                      className="errorIcon"
                      aria-hidden="true"
                    />

                    <span>
                      {errorMessage}
                    </span>
                  </div>
                )}

                {/* SUCCESS */}

                {successMessage && (
                  <div
                    className="formSuccess"
                    role="status"
                  >
                    <span
                      className="successIcon"
                      aria-hidden="true"
                    />

                    <span>
                      {successMessage}
                    </span>
                  </div>
                )}

                {/* SUBMIT */}

                <button
                  type="submit"
                  className="submitButton"
                  disabled={
                    submitting
                  }
                >

                  {submitting ? (
                    <>
                      <span className="loadingSpinner" />
                      <span>
                        Submitting...
                      </span>
                    </>
                  ) : (
                    <>
                      <span
                        className="submitCheckIcon"
                        aria-hidden="true"
                      />

                      <span>
                        Submit for Admin Approval
                      </span>
                    </>
                  )}

                </button>

              </form>

            </section>

          </div>

        </div>

      </main>

    </div>
  );
};

export default FarmerAddProduct;
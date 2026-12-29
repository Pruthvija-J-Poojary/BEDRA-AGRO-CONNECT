import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./FarmerProfile.css";

const API_BASE = "http://localhost:5000/api";

const FarmerProfile = () => {
  const navigate = useNavigate();

  // ============================================================
  // FARMER DATA
  // ============================================================

  const [farmerData, setFarmerData] = useState({
    fullName: "",
    farmName: "",
    email: "",
    phone: "",

    address: "",
    village: "",
    district: "",
    state: "",
    pincode: "",

    farmType: "",
  });

  const [editMode, setEditMode] = useState(false);
  const [showAddressWarning, setShowAddressWarning] = useState(false);
  const [saving, setSaving] = useState(false);

  // ============================================================
  // LOAD FARMER DATA
  // ============================================================

  useEffect(() => {
    loadFarmerData();
  }, []);

  const loadFarmerData = () => {
    try {
      const savedFarmer = localStorage.getItem("farmer");

      if (!savedFarmer) {
        navigate("/farmer-login", { replace: true });
        return;
      }

      const farmer = JSON.parse(savedFarmer);

      const loadedData = {
        fullName: farmer.fullName || farmer.name || "",
        farmName: farmer.farmName || farmer.farm || "",
        email: farmer.email || "",
        phone: farmer.phone || "",

        address: farmer.address || "",
        village: farmer.village || "",
        district: farmer.district || "",
        state: farmer.state || "",
        pincode: farmer.pincode || "",

        farmType: farmer.farmType || "",
      };

      setFarmerData(loadedData);

      if (!loadedData.address.trim()) {
        setShowAddressWarning(true);
      } else {
        setShowAddressWarning(false);
      }
    } catch (error) {
      console.error("Unable to load farmer profile:", error);

      alert("Unable to load farmer profile.");

      navigate("/farmer-login", { replace: true });
    }
  };

  // ============================================================
  // HANDLE INPUT CHANGE
  // ============================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFarmerData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  // ============================================================
  // SAVE PROFILE TO MONGODB
  // ============================================================

  const handleSave = async () => {
    try {
      // --------------------------------------------------------
      // VALIDATION
      // --------------------------------------------------------

      if (!farmerData.fullName.trim()) {
        alert("Please enter your full name.");
        return;
      }

      if (!farmerData.farmName.trim()) {
        alert("Please enter your farm name.");
        return;
      }

      if (!farmerData.phone.trim()) {
        alert("Please enter your phone number.");
        return;
      }

      if (!farmerData.address.trim()) {
        alert(
          "Please add your farm address. Your address is required for delivery and order-related services."
        );
        return;
      }

      if (!farmerData.village.trim()) {
        alert("Please enter your village.");
        return;
      }

      if (!farmerData.district.trim()) {
        alert("Please enter your district.");
        return;
      }

      if (!farmerData.state.trim()) {
        alert("Please enter your state.");
        return;
      }

      if (!farmerData.pincode.trim()) {
        alert("Please enter your pincode.");
        return;
      }

      if (!/^\d{6}$/.test(farmerData.pincode.trim())) {
        alert("Please enter a valid 6-digit pincode.");
        return;
      }

      if (!farmerData.email.trim()) {
        alert("Farmer email is missing. Please login again.");
        return;
      }

      // --------------------------------------------------------
      // START SAVING
      // --------------------------------------------------------

      setSaving(true);

      const response = await fetch(
        `${API_BASE}/farmers/profile/${encodeURIComponent(
          farmerData.email.trim()
        )}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: farmerData.fullName.trim(),
            farmName: farmerData.farmName.trim(),
            email: farmerData.email.trim(),
            phone: farmerData.phone.trim(),

            farmType: farmerData.farmType.trim(),

            address: farmerData.address.trim(),
            village: farmerData.village.trim(),
            district: farmerData.district.trim(),
            state: farmerData.state.trim(),
            pincode: farmerData.pincode.trim(),
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update farmer profile."
        );
      }

      // --------------------------------------------------------
      // GET UPDATED FARMER FROM BACKEND
      // --------------------------------------------------------

      const updatedFarmer = data.farmer || {
        ...JSON.parse(localStorage.getItem("farmer") || "{}"),
        ...farmerData,
      };

      // --------------------------------------------------------
      // UPDATE LOCAL STORAGE
      // --------------------------------------------------------

      localStorage.setItem(
        "farmer",
        JSON.stringify(updatedFarmer)
      );

      // --------------------------------------------------------
      // UPDATE REACT STATE
      // --------------------------------------------------------

      setFarmerData({
        fullName: updatedFarmer.fullName || "",
        farmName: updatedFarmer.farmName || "",
        email: updatedFarmer.email || "",
        phone: updatedFarmer.phone || "",

        address: updatedFarmer.address || "",
        village: updatedFarmer.village || "",
        district: updatedFarmer.district || "",
        state: updatedFarmer.state || "",
        pincode: updatedFarmer.pincode || "",

        farmType: updatedFarmer.farmType || "",
      });

      setEditMode(false);
      setShowAddressWarning(false);

      // --------------------------------------------------------
      // NOTIFY OTHER COMPONENTS
      // --------------------------------------------------------

      window.dispatchEvent(
        new CustomEvent("farmerProfileUpdated", {
          detail: updatedFarmer,
        })
      );

      // Notify admin/farmer related pages if they are listening
      window.dispatchEvent(
        new Event("farmersUpdated")
      );

      alert("Profile updated successfully.");
    } catch (error) {
      console.error("Unable to save farmer profile:", error);

      alert(
        error.message ||
          "Unable to save profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // CANCEL EDIT
  // ============================================================

  const handleCancel = () => {
    loadFarmerData();
    setEditMode(false);
  };

  // ============================================================
  // LOGOUT
  // ============================================================

  const handleLogout = () => {
    localStorage.removeItem("farmerToken");
    localStorage.removeItem("farmer");
    localStorage.removeItem("farmer_logged_in");
    localStorage.removeItem("token");

    navigate("/farmer-login", {
      replace: true,
    });
  };

  // ============================================================
  // HELP
  // ============================================================

  const handleSupport = () => {
    alert(
      "For support, please contact:\n\nEmail: info@bedrafarmhub.com\nPhone: +91 9876543210"
    );
  };

  // ============================================================
  // ADDRESS CHECK
  // ============================================================

  const hasAddress =
    farmerData.address &&
    farmerData.address.trim() !== "";

  // ============================================================
  // RETURN
  // ============================================================

  return (
    <div className="profile-page">

      {/* ======================================================
          SIDEBAR
      ====================================================== */}

      <aside className="profile-sidebar">

        <div className="profile-logo">
          <div className="profile-logo-text">
            <h2>Bedra Agro</h2>
            <span>CONNECT</span>
          </div>
        </div>

        <div className="profile-mini">
          <div className="profile-mini-info">
            <strong>
              {farmerData.fullName || "Farmer"}
            </strong>

            <span>
              {farmerData.farmName || "My Farm"}
            </span>
          </div>
        </div>

        <nav className="profile-navigation">

          <p className="profile-menu-title">
            MAIN MENU
          </p>

          <button
            type="button"
            className="profile-nav-item"
            onClick={() => navigate("/farmer-dashboard")}
          >
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            className="profile-nav-item"
            onClick={() => navigate("/farmer-products")}
          >
            <span>Products</span>
          </button>

          <button
            type="button"
            className="profile-nav-item"
            onClick={() => navigate("/farmer-orders")}
          >
            <span>Orders</span>
          </button>

          <button
            type="button"
            className="profile-nav-item"
            onClick={() => navigate("/farmer-revenue")}
          >
            <span>Revenue</span>
          </button>

          <button
            type="button"
            className="profile-nav-item active"
          >
            <span>Profile</span>
          </button>

        </nav>

        <div className="profile-sidebar-bottom">

          <button
            type="button"
            className="profile-help"
            onClick={handleSupport}
          >
            <span>Help &amp; Support</span>
          </button>

          <button
            type="button"
            className="profile-logout"
            onClick={handleLogout}
          >
            <span>Logout</span>
          </button>

        </div>

      </aside>

      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <main className="profile-main">

        {/* ====================================================
            HEADER
        ==================================================== */}

        <header className="profile-header">

          <div className="profile-header-content">

            <p>FARM ACCOUNT</p>

            <h1>My Profile</h1>

            <span>
              Manage your personal and farm information.
            </span>

          </div>

          {!editMode && (
            <button
              type="button"
              className="edit-profile-button"
              onClick={() => setEditMode(true)}
            >
              Edit Profile
            </button>
          )}

        </header>

        {/* ====================================================
            ADDRESS WARNING
        ==================================================== */}

        {showAddressWarning && !hasAddress && (
          <div className="profile-address-warning">

            <div className="profile-address-warning-icon">
              !
            </div>

            <div className="profile-address-warning-content">

              <h3>Farm Address Required</h3>

              <p>
                You have not added your farm address yet.
                Please add your complete address so that your
                farm information can be properly managed and
                used for order and delivery-related services.
              </p>

            </div>

            {!editMode && (
              <button
                type="button"
                onClick={() => setEditMode(true)}
                className="add-address-button"
              >
                Add Address
              </button>
            )}

          </div>
        )}

        {/* ====================================================
            PROFILE HERO
        ==================================================== */}

        <section className="profile-hero">

          <div className="profile-hero-content">

            <h2>
              {farmerData.fullName || "Farmer"}
            </h2>

            <p>
              {farmerData.farmName || "My Farm"}
            </p>

            <span>
              Farmer Account
            </span>

          </div>

        </section>

        {/* ====================================================
            PERSONAL INFORMATION
        ==================================================== */}

        <section className="profile-card">

          <div className="profile-card-header">

            <div>
              <h2>Personal Information</h2>

              <p>
                Your registered farmer account details
              </p>
            </div>

          </div>

          <div className="profile-form">

            <div className="profile-field">

              <label htmlFor="profile-full-name">
                Full Name
              </label>

              <input
                id="profile-full-name"
                type="text"
                name="fullName"
                value={farmerData.fullName}
                onChange={handleChange}
                disabled={!editMode}
                placeholder="Enter your full name"
              />

            </div>

            <div className="profile-field">

              <label htmlFor="profile-farm-name">
                Farm Name
              </label>

              <input
                id="profile-farm-name"
                type="text"
                name="farmName"
                value={farmerData.farmName}
                onChange={handleChange}
                disabled={!editMode}
                placeholder="Enter your farm name"
              />

            </div>

            <div className="profile-field">

              <label htmlFor="profile-email">
                Email Address
              </label>

              <input
                id="profile-email"
                type="email"
                name="email"
                value={farmerData.email}
                disabled
                placeholder="Farmer email"
              />

            </div>

            <div className="profile-field">

              <label htmlFor="profile-phone">
                Phone Number
              </label>

              <input
                id="profile-phone"
                type="tel"
                name="phone"
                value={farmerData.phone}
                onChange={handleChange}
                disabled={!editMode}
                placeholder="Enter your phone number"
              />

            </div>

            <div className="profile-field">

              <label htmlFor="profile-farm-type">
                Farm Type
              </label>

              <select
                id="profile-farm-type"
                name="farmType"
                value={farmerData.farmType}
                onChange={handleChange}
                disabled={!editMode}
              >
                <option value="">
                  Select Farm Type
                </option>

                <option value="Organic Farm">
                  Organic Farm
                </option>

                <option value="Vegetable Farm">
                  Vegetable Farm
                </option>

                <option value="Fruit Farm">
                  Fruit Farm
                </option>

                <option value="Dairy Farm">
                  Dairy Farm
                </option>

                <option value="Mixed Farm">
                  Mixed Farm
                </option>

                <option value="Other">
                  Other
                </option>

              </select>

            </div>

          </div>

        </section>

        {/* ====================================================
            FARM ADDRESS
        ==================================================== */}

        <section
          className={`profile-card ${
            !hasAddress
              ? "profile-address-card-missing"
              : ""
          }`}
        >

          <div className="profile-card-header">

            <div>

              <h2>Farm Address</h2>

              <p>
                Add your complete farm location details.
              </p>

            </div>

            {!hasAddress && (
              <span className="address-required-badge">
                Required
              </span>
            )}

          </div>

          <div className="profile-form">

            <div className="profile-field profile-field-full">

              <label htmlFor="profile-address">
                Complete Address *
              </label>

              <textarea
                id="profile-address"
                name="address"
                value={farmerData.address}
                onChange={handleChange}
                disabled={!editMode}
                placeholder="Enter your complete farm address"
                rows="4"
              />

            </div>

            <div className="profile-field">

              <label htmlFor="profile-village">
                Village *
              </label>

              <input
                id="profile-village"
                type="text"
                name="village"
                value={farmerData.village}
                onChange={handleChange}
                disabled={!editMode}
                placeholder="Enter village"
              />

            </div>

            <div className="profile-field">

              <label htmlFor="profile-district">
                District *
              </label>

              <input
                id="profile-district"
                type="text"
                name="district"
                value={farmerData.district}
                onChange={handleChange}
                disabled={!editMode}
                placeholder="Enter district"
              />

            </div>

            <div className="profile-field">

              <label htmlFor="profile-state">
                State *
              </label>

              <input
                id="profile-state"
                type="text"
                name="state"
                value={farmerData.state}
                onChange={handleChange}
                disabled={!editMode}
                placeholder="Enter state"
              />

            </div>

            <div className="profile-field">

              <label htmlFor="profile-pincode">
                Pincode *
              </label>

              <input
                id="profile-pincode"
                type="text"
                name="pincode"
                value={farmerData.pincode}
                onChange={handleChange}
                disabled={!editMode}
                placeholder="Enter 6-digit pincode"
                maxLength="6"
              />

            </div>

          </div>

        </section>

        {/* ====================================================
            ACTIONS
        ==================================================== */}

        {editMode && (
          <div className="profile-actions">

            <button
              type="button"
              className="cancel-profile"
              onClick={handleCancel}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="button"
              className="save-profile"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>

          </div>
        )}

        {/* ====================================================
            ADDRESS STATUS
        ==================================================== */}

        {!editMode && hasAddress && (
          <div className="profile-address-complete">

            <span className="address-complete-icon">
              OK
            </span>

            <div>

              <strong>
                Farm address added
              </strong>

              <p>
                {farmerData.address}

                {farmerData.village
                  ? `, ${farmerData.village}`
                  : ""}

                {farmerData.district
                  ? `, ${farmerData.district}`
                  : ""}

                {farmerData.state
                  ? `, ${farmerData.state}`
                  : ""}

                {farmerData.pincode
                  ? ` - ${farmerData.pincode}`
                  : ""}
              </p>

            </div>

          </div>
        )}

        {/* ====================================================
            ACCOUNT INFORMATION
        ==================================================== */}

        <section className="account-info">

          <div className="account-info-card">

            <div className="account-info-icon">
              A
            </div>

            <div className="account-info-content">

              <h3>Farmer Account</h3>

              <p>
                Your account is connected to Bedra Agro Connect.
              </p>

            </div>

          </div>

          <div className="account-info-card">

            <div className="account-info-icon">
              S
            </div>

            <div className="account-info-content">

              <h3>Account Security</h3>

              <p>
                Your login information is securely managed.
              </p>

            </div>

          </div>

          <div className="account-info-card">

            <div className="account-info-icon">
              L
            </div>

            <div className="account-info-content">

              <h3>Farm Location</h3>

              <p>
                {hasAddress
                  ? "Your farm address has been added."
                  : "Please add your farm address from your profile."}
              </p>

            </div>

          </div>

        </section>

      </main>

    </div>
  );
};

export default FarmerProfile;
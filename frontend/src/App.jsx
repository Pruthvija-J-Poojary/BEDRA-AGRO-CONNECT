// Import BrowserRouter from react-router-dom.
// BrowserRouter is used to enable routing in the React application.
import {
  BrowserRouter,

  // Import Routes to contain all the Route components.
  Routes,

  // Import Route to define individual URL paths.
  Route,
} from "react-router-dom";


// Import the Home component.
// This component is displayed when the user visits "/".
import Home from "./Home";


// Import the Farmer Login component.
// This component handles farmer login.
import FarmerLogin from "./FarmerLogin";


// Import the User Login component.
// This component handles customer/user login.
import UserLogin from "./UserLogin";


// Import the User Registration component.
// This component allows new customers/users to register.
import UserRegister from "./UserRegister";


// Import the Ecommerce component.
// This is the main shopping page for customers.
import Ecommerce from "./Ecommerce";


// Import the User Profile component.
// This page displays the logged-in customer's profile.
import UserProfile from "./UserProfile";


// Import the ProductReview component.
// This component allows customers to review products.
import ProductReview from "./ProductReview";


// Import ProtectedRoute.
// This component is used to protect pages that require authentication.
import ProtectedRoute from "./ProtectedRoute";


// Import the Farmer Dashboard component.
// This is the main dashboard for farmers.
import FarmerDashboard from "./FarmerDashboard";


// Import the Farmer Products component.
// This page allows farmers to view and manage their products.
import FarmerProducts from "./FarmerProducts";


// Import the Farmer Add Product component.
// This page allows farmers to add a new product.
import FarmerAddProduct from "./FarmerAddProduct.jsx";


// Import the Farmer Orders component.
// This page displays orders received by the farmer.
import FarmerOrders from "./FarmerOrders";


// Import the Farmer Revenue component.
// This page displays the farmer's sales and revenue information.
import FarmerRevenue from "./FarmerRevenue";


// Import the Farmer Profile component.
// This page displays the farmer's profile information.
import FarmerProfile from "./FarmerProfile";


// Import the Admin Dashboard component.
// This is the main dashboard for the administrator.
import Admindashboard from "./Admindashboard";


// Import the Admin Users component.
// This page allows the administrator to manage customers/users.
import AdminUsers from "./AdminUsers";


// Import the Admin Farmers component.
// This page allows the administrator to manage farmers.
import AdminFarmers from "./AdminFarmers";


// Import the Admin Products component.
// This page allows the administrator to manage product approvals.
import AdminProducts from "./AdminProducts";


// Import the Admin Orders component.
// This page allows the administrator to view and manage orders.
import AdminOrders from "./AdminOrders";


// Import the Admin Reports component.
// This page displays system reports and statistics.
import AdminReports from "./AdminReports";


// Import the ChatBot component.
// This is the customer chatbot displayed in the application.
import ChatBot from "./ChatBot";


// Import the AdminChat component.
// This allows the administrator to communicate with customers.
import AdminChat from "./AdminChat";


// App is the main component of the React application.
// It contains all the routes used in the project.
function App() {

  // Return the complete application interface.
  return (

    // BrowserRouter enables URL-based navigation without reloading the page.
    <BrowserRouter>

       <Routes>


        // ==================================================
        // HOME PAGE
        // ==================================================

        // Route for the home page.
        // When the URL is "/", the Home component will be displayed.
        <Route
          // Define the URL path for the home page.
          path="/"

          // Display the Home component for this path.
          element={<Home />}
        />


        // ==================================================
        // CUSTOMER / FARMER AUTHENTICATION
        // ==================================================

        // Route for farmer login.
        // When the farmer visits "/farmer-login",
        // the FarmerLogin component will be displayed.
        <Route
          // URL path for farmer login.
          path="/farmer-login"

          // Display the FarmerLogin component.
          element={<FarmerLogin />}
        />


        // Route for customer/user login.
        // When the user visits "/user-login",
        // the UserLogin component will be displayed.
        <Route
          // URL path for user login.
          path="/user-login"

          // Display the UserLogin component.
          element={<UserLogin />}
        />


        // Route for customer/user registration.
        // When a new customer visits "/user-register",
        // the UserRegister component will be displayed.
        <Route
          // URL path for user registration.
          path="/user-register"

          // Display the UserRegister component.
          element={<UserRegister />}
        />


        // ==================================================
        // CUSTOMER ECOMMERCE
        // ==================================================

        // Route for the customer ecommerce page.
        // This page is protected so only logged-in users can access it.
        <Route
          // URL path for ecommerce.
          path="/ecommerce"

          // ProtectedRoute checks whether the customer is authenticated.
          // If authenticated, Ecommerce is displayed.
          // Otherwise, the user is redirected to login.
          element={
            <ProtectedRoute>

              // Main ecommerce shopping page.
              <Ecommerce />

            </ProtectedRoute>
          }
        />


        // Route for the customer profile page.
        // This page displays the customer's personal information.
        <Route
          // URL path for customer profile.
          path="/user-profile"

          // Display the UserProfile component.
          element={<UserProfile />}
        />


        // Route for product reviews.
        // Customers can use this page to submit/view product reviews.
        <Route
          // URL path for product review.
          path="/review"

          // Display the ProductReview component.
          // IMPORTANT: Component name starts with capital P.
          element={<ProductReview />}
        />


        // ==================================================
        // FARMER DASHBOARD
        // ==================================================

        // Route for the farmer dashboard.
        // This is the main page for farmer activities.
        <Route
          // URL path for farmer dashboard.
          path="/farmer-dashboard"

          // Display the FarmerDashboard component.
          element={<FarmerDashboard />}
        />


        // Route for farmer products.
        // Farmers can view and manage their products here.
        <Route
          // URL path for farmer products.
          path="/farmer-products"

          // Display the FarmerProducts component.
          element={<FarmerProducts />}
        />


        // Route for adding a new farmer product.
        // Farmers can submit products from this page.
        <Route
          // URL path for adding a product.
          path="/farmer-add-product"

          // Display the FarmerAddProduct component.
          element={<FarmerAddProduct />}
        />


        // Route for farmer orders.
        // Farmers can view customer orders here.
        <Route
          // URL path for farmer orders.
          path="/farmer-orders"

          // Display the FarmerOrders component.
          element={<FarmerOrders />}
        />


        // Route for farmer revenue.
        // Farmers can view their sales and revenue here.
        <Route
          // URL path for farmer revenue.
          path="/farmer-revenue"

          // Display the FarmerRevenue component.
          element={<FarmerRevenue />}
        />


        // Route for farmer profile.
        // Farmers can view their profile information here.
        <Route
          // URL path for farmer profile.
          path="/farmer-profile"

          // Display the FarmerProfile component.
          element={<FarmerProfile />}
        />


        // ==================================================
        // ADMIN DASHBOARD
        // ==================================================

        // Route for the administrator dashboard.
        // This is the main control panel for the administrator.
        <Route
          // URL path for admin dashboard.
          path="/admin-dashboard"

          // Display the Admindashboard component.
          element={<Admindashboard />}
        />


        // ==================================================
        // ADMIN USERS
        // ==================================================

        // Route for total users.
        // Admin can view and manage registered customers.
        <Route
          // URL path for users.
          path="/total-users"

          // Display the AdminUsers component.
          element={<AdminUsers />}
        />


        // ==================================================
        // ADMIN FARMERS
        // ==================================================

        // Route for total farmers.
        // Admin can view and manage registered farmers.
        <Route
          // URL path for farmers.
          path="/total-farmers"

          // Display the AdminFarmers component.
          element={<AdminFarmers />}
        />


        // ==================================================
        // ADMIN PRODUCTS
        // ==================================================

        // Route for product management.
        // Admin can approve, reject, or manage products here.
        <Route
          // URL path for admin products.
          path="/products"

          // Display the AdminProducts component.
          element={<AdminProducts />}
        />


        // ==================================================
        // ADMIN ORDERS
        // ==================================================

        // Route for order management.
        // Admin can view customer and farmer orders here.
        <Route
          // URL path for admin orders.
          path="/orders"

          // Display the AdminOrders component.
          element={<AdminOrders />}
        />


        // ==================================================
        // ADMIN REPORTS
        // ==================================================

        // Route for system reports.
        // Admin can view statistics and reports here.
        <Route
          // URL path for reports.
          path="/reports"

          // Display the AdminReports component.
          element={<AdminReports />}
        />


        // ==================================================
        // ADMIN CUSTOMER CHAT
        // ==================================================

        // Route for admin chat.
        // Admin can communicate with customers from this page.
        <Route
          // URL path for admin chat.
          path="/admin-chat"

          // Display the AdminChat component.
          element={<AdminChat />}
        />


      // End of Routes component.
      </Routes>


      <ChatBot />


    // Close BrowserRouter.
    </BrowserRouter>
  );
}


// Export the App component.
// This allows main.jsx/index.jsx to use the App component.
export default App;
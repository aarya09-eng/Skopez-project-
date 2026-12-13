import { useContext, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import "./App.css";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Authentication from "./pages/Authentication";

import Cart from "./pages/customer/Cart";
import Profile from "./pages/customer/Profile";
import CategoryProducts from "./pages/customer/CategoryProducts";
import IndividualProduct from "./pages/customer/IndividualProduct";

import Admin from "./pages/admin/Admin";
import AllProducts from "./pages/admin/AllProducts";
import AllUsers from "./pages/admin/AllUsers";
import AllOrders from "./pages/admin/AllOrders";
import NewProduct from "./pages/admin/NewProduct";
import UpdateProduct from "./pages/admin/UpdateProduct";
import { GeneralContext } from "./context/GeneralContext";

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
};

const ProtectedRoute = ({ children, requiredRole }) => {
  const { currentUser } = useContext(GeneralContext);
  if (!currentUser) {
    return <Navigate to="/auth" replace />;
  }
  if (requiredRole && currentUser.usertype !== requiredRole) {
    return <Navigate to={currentUser.usertype === "admin" ? "/admin" : "/"} replace />;
  }
  return children;
};

function App() {
  const { currentUser } = useContext(GeneralContext);
  const isAdminRoute = currentUser?.usertype === "admin";

  return (
    <div className={`App ${isAdminRoute ? "App--admin" : "App--store"}`}>
      <ScrollToTop />
      <Navbar />

      <Routes>
        <Route path="/auth" element={<Authentication />} />
        <Route exact path="/" element={<Home />} />
        <Route
          path="/cart"
          element={
            <ProtectedRoute requiredRole="customer">
              <Cart />
            </ProtectedRoute>
          }
        />
        <Route path="/product/:id" element={<IndividualProduct />} />
        <Route path="/category/:category" element={<CategoryProducts />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute requiredRole="customer">
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <Admin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/all-products"
          element={
            <ProtectedRoute requiredRole="admin">
              <AllProducts />
            </ProtectedRoute>
          }
        />
        <Route
          path="/all-users"
          element={
            <ProtectedRoute requiredRole="admin">
              <AllUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/all-orders"
          element={
            <ProtectedRoute requiredRole="admin">
              <AllOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/new-product"
          element={
            <ProtectedRoute requiredRole="admin">
              <NewProduct />
            </ProtectedRoute>
          }
        />
        <Route
          path="/update-product/:id"
          element={
            <ProtectedRoute requiredRole="admin">
              <UpdateProduct />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;

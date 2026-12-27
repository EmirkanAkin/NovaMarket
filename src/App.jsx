import { domAnimation, LazyMotion, MotionConfig } from "framer-motion";
import { lazy } from "react";
import { Toaster } from "react-hot-toast";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/layout/Layout";
import RequireAuth from "./components/auth/RequireAuth";
import { AuthProvider } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";
import { CatalogProvider } from "./contexts/CatalogContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { WishlistProvider } from "./contexts/WishlistContext";
import Home from "./pages/shop/Home";
import NotFound from "./pages/info/NotFound";

const Admin = lazy(() => import("./pages/admin/Admin"));
const Cart = lazy(() => import("./pages/shop/Cart"));
const Checkout = lazy(() => import("./pages/shop/Checkout"));
const Favorites = lazy(() => import("./pages/shop/Favorites"));
const Login = lazy(() => import("./pages/account/Login"));
const DemoPanel = lazy(() => import("./pages/demo/Panel"));
const Orders = lazy(() => import("./pages/account/Orders"));
const Privacy = lazy(() => import("./pages/info/Privacy"));
const ProductDetail = lazy(() => import("./pages/shop/ProductDetail"));
const Profile = lazy(() => import("./pages/account/Profile"));
const Register = lazy(() => import("./pages/account/Register"));
const ResetPassword = lazy(() => import("./pages/account/ResetPassword"));
const Support = lazy(() => import("./pages/info/Support"));
const Terms = lazy(() => import("./pages/info/Terms"));

const toastOptions = {
  style: { borderRadius: "16px", background: "#111827", color: "#fff", fontWeight: 600, fontSize: "14px" },
};

export default function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <AuthProvider>
            <CatalogProvider>
              <CartProvider>
                <WishlistProvider>
                  <Toaster position="top-center" toastOptions={toastOptions} />
                  <BrowserRouter>
                    <Routes>
                      <Route element={<Layout />}>
                        <Route index element={<Home />} />
                        <Route path="product/:id" element={<ProductDetail />} />
                        <Route path="favorites" element={<Favorites />} />
                        <Route path="cart" element={<Cart />} />
                        <Route path="support" element={<Support />} />
                        <Route path="privacy" element={<Privacy />} />
                        <Route path="terms" element={<Terms />} />
                        <Route path="panel/:tab?" element={<DemoPanel />} />
                        <Route path="login" element={<Login />} />
                        <Route path="register" element={<Register />} />
                        <Route path="reset-password" element={<ResetPassword />} />
                        <Route element={<RequireAuth />}>
                          <Route path="checkout" element={<Checkout />} />
                          <Route path="orders" element={<Orders />} />
                          <Route path="profile" element={<Profile />} />
                        </Route>
                        <Route element={<RequireAuth admin />}>
                          <Route path="admin/:tab?" element={<Admin />} />
                        </Route>
                        <Route path="*" element={<NotFound />} />
                      </Route>
                    </Routes>
                  </BrowserRouter>
                </WishlistProvider>
              </CartProvider>
            </CatalogProvider>
          </AuthProvider>
        </ThemeProvider>
      </MotionConfig>
    </LazyMotion>
  );
}

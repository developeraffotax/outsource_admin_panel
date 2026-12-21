import { lazy } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  Outlet,
} from "react-router-dom";

import AdminLayout from "./components/layout/AdminLayout";
import LoginPage from "./pages/Login.page";
import { isAuthenticated, isCurrentUserAdmin } from "./utils/auth";

// Each page is its own chunk, so content editors do not download the charting
// and antd code that only the Dashboard and Analytics pages use.
const DashboardPage = lazy(() => import("./pages/Dashboard.page"));
const AnalyticsPage = lazy(() => import("./pages/Analytics.page"));
const OrdersPage = lazy(() => import("./pages/Orders.page"));
const UsersPage = lazy(() => import("./pages/Users.page"));
const HomePage = lazy(() => import("./pages/Home.page"));
const ServicesPage = lazy(() => import("./pages/Services.page"));
const AboutUsPage = lazy(() => import("./pages/AboutUs.page"));
const FaqPage = lazy(() => import("./pages/Faq.page"));
const ContactUsPage = lazy(() => import("./pages/ContactUs.page"));
const BuyServicePage = lazy(() => import("./pages/BuyService.page"));

/** Where a signed-in person lands: admins on the dashboard, editors on content. */
const landingPath = () => (isCurrentUserAdmin() ? "/dashboard" : "/home");

const GuestRoute = () => {
  return isAuthenticated() ? <Navigate to={landingPath()} replace /> : <Outlet />;
};

const PrivateRoute = () => {
  return isAuthenticated() ? <Outlet /> : <Navigate to="/login" replace />;
};

const AdminRoute = () => {
  return isCurrentUserAdmin() ? <Outlet /> : <Navigate to="/home" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Navigate
              to={isAuthenticated() ? landingPath() : "/login"}
              replace
            />
          }
        />

        {/* Guests only */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        {/* Signed in: everything shares the sidebar layout */}
        <Route element={<PrivateRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/home" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/about-us" element={<AboutUsPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/contact-us" element={<ContactUsPage />} />
            <Route path="/buy-service" element={<BuyServicePage />} />

            {/* Admins only */}
            <Route element={<AdminRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/users" element={<UsersPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

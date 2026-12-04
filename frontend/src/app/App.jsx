/*
 * Viva: Maps URLs to public, student and shop screens and updates the browser title.
 * SessionGate checks the expected role before the signed-in layout renders. Django still checks permission on every protected request.
 */

import { useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { SessionGate } from "../features/auth/SessionGate.jsx";
import { RegisterPage } from "../features/auth/RegisterPage.jsx";
import { ResendVerificationPage } from "../features/auth/ResendVerificationPage.jsx";
import { VerifyEmailPage } from "../features/auth/VerifyEmailPage.jsx";
import { LoginPage } from "../features/auth/LoginPage.jsx";
import { LandingPage } from "../features/landing/LandingPage.jsx";
import { Workspace } from "./Workspace.jsx";
import { OrderDetailsPage } from "../features/orders/OrderDetailsPage.jsx";
import { OrdersPage } from "../features/orders/OrdersPage.jsx";
import { EditOrderPage } from "../features/orders/EditOrderPage.jsx";
import { NewOrderPage } from "../features/orders/NewOrderPage.jsx";
import { HandoutsPage } from "../features/handouts/HandoutsPage.jsx";
import { UploadHandoutPage } from "../features/handouts/UploadHandoutPage.jsx";
import { ShopPricesPage } from "../features/shop/ShopPricesPage.jsx";
import { ShopQueuePage } from "../features/shop/ShopQueuePage.jsx";
import { ShopStatsPage } from "../features/shop/ShopStatsPage.jsx";
import { NotificationsPage } from "../features/notifications/NotificationsPage.jsx";

const pageTitles = {
  "/": "My Orders",
  "/welcome": "Campus printing",
  "/login": "Sign in",
  "/register": "Create a student account",
  "/resend-verification": "Resend verification email",
  "/shop": "Print shop queue",
  "/shop/prices": "Print prices",
  "/shop/stats": "Print shop statistics",
  "/orders/new": "New print order",
  "/handouts": "Class handouts",
  "/handouts/new": "Upload handout",
  "/notifications": "Notifications",
};

function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    const orderTitle = /^\/orders\/\d+\/edit$/.test(pathname) ? "Edit order"
      : /^\/orders\/\d+$/.test(pathname) ? "Order details" : null;
    const page = pathname.startsWith("/verify/") ? "Verify email" : pageTitles[pathname] || orderTitle || "Page not found";
    document.title = `${page} | PrintQ FCCU`;
  }, [pathname]);

  return (
    <Routes>
      <Route path="/welcome" element={<LandingPage />} />
      <Route path="/login" element={<SessionGate guest><LoginPage /></SessionGate>} />
      <Route path="/register" element={<SessionGate guest><RegisterPage /></SessionGate>} />
      <Route path="/resend-verification" element={<ResendVerificationPage />} />
      <Route path="/verify/:uid/:token" element={<VerifyEmailPage />} />
      <Route element={<SessionGate student><Workspace /></SessionGate>}>
        <Route path="/" element={<OrdersPage />} />
        <Route path="/orders/:id" element={<OrderDetailsPage />} />
        <Route path="/orders/new" element={<NewOrderPage />} />
        <Route path="/orders/:id/edit" element={<EditOrderPage />} />
        <Route path="/handouts" element={<HandoutsPage />} />
        <Route path="/handouts/new" element={<UploadHandoutPage />} />
      </Route>
      <Route element={<SessionGate staff><Workspace /></SessionGate>}>
        <Route path="/shop" element={<ShopQueuePage />} />
        <Route path="/shop/prices" element={<ShopPricesPage />} />
        <Route path="/shop/stats" element={<ShopStatsPage />} />
      </Route>
      <Route element={<SessionGate><Workspace /></SessionGate>}>
        <Route path="/notifications" element={<NotificationsPage />} />
      </Route>
      <Route
        path="*"
        element={
          <main className="page-width missing-page">
            <h1>Page not found</h1>
            <Link className="button button-primary" to="/welcome">Back to PrintQ FCCU</Link>
          </main>
        }
      />
    </Routes>
  );
}

export default App;

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Provider } from "react-redux";
import { Toaster } from "react-hot-toast";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { initializeAuth } from "./store/slices/authSlice";
import store from "./store/store";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AddClient from "./pages/admin/AddClient";
import ClientStatement from "./pages/client/ClientStatement";
import Stages from "./pages/admin/Stages";
import Documents from "./pages/admin/Documents";
import ClientDashboard from "./pages/client/ClientLandingpage";
import ClientForm from "./pages/client/ClientForm";
import FilePreparation from "./pages/client/FilePreparation";
import ClientDetailes from "./pages/client/ClientDetailes";
import ClientMoreDetailes from "./pages/client/ClientMoreDetailes";
import FamilyMemberDetails from "./pages/client/FamilyMemberDetails";
import AdminDetailes from "./pages/admin/Detailes";

function AppContent() {
  const dispatch = useDispatch();
  const { isAuthenticated, userType, isInitialized } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(initializeAuth());
  }, [dispatch]);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route 
          path="/login" 
          element={
            isAuthenticated ? (
              userType === "client" ? (
                <Navigate to="/client/form" replace />
              ) : (
                <Navigate to="/admin/dashboard" replace />
              )
            ) : (
              <Login />
            )
          } 
        />
        
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedUserTypes={["admin", "superadmin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/add-client"
          element={
            <ProtectedRoute allowedUserTypes={["admin", "superadmin"]}>
              <AddClient />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/client-statement"
          element={
            <ProtectedRoute allowedUserTypes={["admin", "superadmin"]}>
              <ClientStatement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/stages/:clientId"
          element={
            <ProtectedRoute allowedUserTypes={["admin", "superadmin"]}>
              <Stages />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/documents/:clientId"
          element={
            <ProtectedRoute allowedUserTypes={["admin", "superadmin"]}>
              <Documents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/details/:clientId"
          element={
            <ProtectedRoute allowedUserTypes={["admin", "superadmin"]}>
              <AdminDetailes />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/client/dashboard"
          element={
            <ProtectedRoute allowedUserTypes={["client"]}>
              <ClientDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/form"
          element={
            <ProtectedRoute allowedUserTypes={["client"]}>
              <ClientForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/stage/:stageId"
          element={
            <ProtectedRoute allowedUserTypes={["client"]}>
              <FilePreparation />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/details/:id"
          element={
            <ProtectedRoute allowedUserTypes={["client"]}>
              <ClientDetailes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/more-details/:id"
          element={
            <ProtectedRoute allowedUserTypes={["client"]}>
              <ClientMoreDetailes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/family-member/:memberId"
          element={
            <ProtectedRoute allowedUserTypes={["client"]}>
              <FamilyMemberDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/statement/:clientId"
          element={
            <ProtectedRoute allowedUserTypes={["client"]}>
              <ClientStatement />
            </ProtectedRoute>
          }
        />
        
        <Route 
          path="/logout" 
          element={<Navigate to="/login" replace />}
        />
        
        <Route 
          path="/" 
          element={
            isAuthenticated ? (
              userType === "client" ? (
                <Navigate to="/client/dashboard" replace />
              ) : (
                <Navigate to="/admin/dashboard" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        <Route path="/admin/login" element={<Navigate to="/login" replace />} />
        <Route path="/client/login" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      <Toaster 
        position="top-right"
      />
    </BrowserRouter>
  );
}

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;

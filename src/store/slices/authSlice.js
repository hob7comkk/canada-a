import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { adminLogin, clientLogin, clientVerify, clientVerifyWithoutLogin } from "../services/authService";

export const loginAdmin = createAsyncThunk(
  "auth/loginAdmin",
  async (credentials, { rejectWithValue }) => {
    try {

      const response = await adminLogin(credentials);

      return response.data;
    } catch (error) {

      return rejectWithValue(error.response?.data?.message || error.message || "Admin login failed");
    }
  }
);

export const loginClient = createAsyncThunk(
  "auth/loginClient",
  async (licenseOrTracking, { rejectWithValue }) => {
    try {

      const response = await clientLogin(licenseOrTracking);

      return response.data;
    } catch (error) {

      return rejectWithValue(error.response?.data?.message || error.message || "Client login failed");
    }
  }
);

export const verifyClientFields = createAsyncThunk(
  "auth/verifyClientFields",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await clientVerify(payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message || "Verification failed");
    }
  }
);

export const verifyClientWithoutLogin = createAsyncThunk(
  "auth/verifyClientWithoutLogin",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await clientVerifyWithoutLogin(payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message || "Verification failed");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    userType: null, // 'admin', 'superadmin', or 'client'
    isInitialized: false,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.userType = null;
      state.error = null;
      // Remove from sessionStorage only (not localStorage for security)
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("userType");
      sessionStorage.removeItem("user");
    },
    clearError: (state) => {
      state.error = null;
    },
    initializeAuth: (state) => {
      // Use sessionStorage instead of localStorage for better security
      const token = sessionStorage.getItem("token");
      const userType = sessionStorage.getItem("userType");
      const user = sessionStorage.getItem("user");

      if (token && userType) {
        state.token = token;
        state.userType = userType;
        state.isAuthenticated = true;
        
        if (user) {
          try {
            state.user = JSON.parse(user);
          } catch (e) {
            // Invalid user data, clear it
            sessionStorage.removeItem("user");
          }
        }
      }
      state.isInitialized = true;
    },
  },
  extraReducers: (builder) => {
    builder

      .addCase(loginAdmin.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginAdmin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.admin || action.payload.user;
        state.token = action.payload.token || action.payload.accessToken;
        state.isAuthenticated = true;

        const adminData = action.payload.admin || action.payload.user;
        state.userType = adminData?.type || adminData?.role || "admin";
        state.error = null;

        // Use sessionStorage for better security (cleared when tab closes)
        sessionStorage.setItem("token", state.token);
        sessionStorage.setItem("userType", state.userType);
        sessionStorage.setItem("user", JSON.stringify(state.user));
      })
      .addCase(loginAdmin.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        state.userType = null;
      })

      .addCase(loginClient.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginClient.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.client || action.payload.user;
        state.token = action.payload.token || action.payload.accessToken;
        state.isAuthenticated = true;

        const clientData = action.payload.client || action.payload.user;
        state.userType = clientData?.type || clientData?.role || "client";
        state.error = null;

        // Use sessionStorage for better security (cleared when tab closes)
        sessionStorage.setItem("token", state.token);
        sessionStorage.setItem("userType", state.userType);
        sessionStorage.setItem("user", JSON.stringify(state.user));
      })
      .addCase(loginClient.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        state.userType = null;
      })

      .addCase(verifyClientFields.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyClientFields.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(verifyClientFields.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      .addCase(verifyClientWithoutLogin.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyClientWithoutLogin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.client || action.payload.user;
        state.token = action.payload.token || action.payload.accessToken;
        state.isAuthenticated = true;

        const clientData = action.payload.client || action.payload.user;
        state.userType = clientData?.type || clientData?.role || "client";
        state.error = null;

        // Use sessionStorage for better security (cleared when tab closes)
        sessionStorage.setItem("token", state.token);
        sessionStorage.setItem("userType", state.userType);
        sessionStorage.setItem("user", JSON.stringify(state.user));
      })
      .addCase(verifyClientWithoutLogin.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        state.userType = null;
      });
  },
});

export const { logout, clearError, initializeAuth } = authSlice.actions;
export default authSlice.reducer;

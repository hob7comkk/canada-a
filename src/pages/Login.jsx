import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginAdmin, loginClient, clearError, logout } from "../store/slices/authSlice";
import { toast } from "react-hot-toast";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { isLoading, error: authError, isAuthenticated, userType } = useSelector((state) => state.auth);

  const [credentials, setCredentials] = useState({
    input: "",
    password: ""
  });
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [localError, setLocalError] = useState("");
  const [detectedLoginType, setDetectedLoginType] = useState(null); // "admin" or "client"

 
  useEffect(() => {
    dispatch(clearError());
    setLocalError("");
    setCredentials({
      input: "",
      password: ""
    });
    setDetectedLoginType(null);
  }, [dispatch]);

 
  useEffect(() => {
  
    if (isAuthenticated && location.pathname === '/login') {

      dispatch(logout());
    }
  }, [location, isAuthenticated, dispatch]);


  useEffect(() => {

    if (isAuthenticated && userType) {

      if (userType === "admin" || userType === "superadmin") {
        toast.success("مرحباً بالمسؤول! تم تسجيل الدخول بنجاح");

        navigate("/admin/dashboard");
      } else if (userType === "client") {
        toast.success("Welcome Client! Login successful");

        navigate("/client/form");
      } else {

      }
    }
  }, [isAuthenticated, userType, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCredentials(prev => ({ ...prev, [name]: value }));
    setLocalError("");
    

    if (name === "input") {
   
      if (value.trim()) {
        const loginType = detectLoginType(value);
        setDetectedLoginType(loginType);
      } else {
        setDetectedLoginType(null);
      }
    }
  };


  const detectLoginType = (input) => {
    const trimmedInput = input.trim();

    if (trimmedInput.includes('TRK-') || trimmedInput.match(/^[A-Z]{3}-\d{10}-\d{4}$/)) {

      return "client";
    }
    
    if (/^\d+$/.test(trimmedInput)) {

      return "client";
    }
    
    if (/^[\d-]+$/.test(trimmedInput)) {

      return "client";
    }
    
    if (/^R\d+$/.test(trimmedInput)) {

      return "client";
    }
    
    if (/^[A-Z]\d+$/.test(trimmedInput)) {

      return "client";
    }
    
    if (/^[A-Z0-9]+$/.test(trimmedInput) && trimmedInput.length > 5) {

      return "client";
    }
    
    if (/^[a-zA-Z]+$/.test(trimmedInput)) {

      return "admin";
    }
    
    if (/^[a-zA-Z0-9]+$/.test(trimmedInput)) {

      return "admin";
    }
    

    return "admin";
  };

  const handleLogin = () => {
    if (!credentials.input.trim()) {
      setLocalError("Please enter your username or tracking number");
      return;
    }

    const loginType = detectLoginType(credentials.input);
    setDetectedLoginType(loginType);

    if (loginType === "admin") {
      setLocalError("");
      setShowPasswordModal(true);
    } else {

      handleClientDirectLogin();
    }
  };

  const handleSubmitLogin = async () => {
    try {
      if (!credentials.password) {
        setLocalError("Please enter your password");
        return;
      }

      const result = await dispatch(loginAdmin({ 
        username: credentials.input, 
        password: credentials.password 
      })).unwrap();

      setShowPasswordModal(false);
    } catch (e) {
      setLocalError(typeof e === "string" ? e : "Login failed");
    }
  };

  const handleClientDirectLogin = async () => {
    if (!credentials.input.trim()) {
      setLocalError("Please enter your license or tracking number");
      return;
    }
    
    try {

      const result = await dispatch(loginClient(credentials.input)).unwrap();

    } catch (e) {
      setLocalError(typeof e === "string" ? e : "Login failed");
    }
  };


  const handleLogout = () => {
    dispatch(logout());
    setCredentials({ input: "", password: "" });
    setDetectedLoginType(null);
    setLocalError("");
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="relative w-full max-w-sm">
        <img
          src="../public/images/1.png"
          alt="Background"
          className="w-full h-auto object-contain drop-shadow-2xl"
        />

        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pt-8">
          <div className="w-full max-w-xs mx-auto px-8">
            <div className="space-y-4">

              <div className="relative flex justify-center">
                <input
                  className="w-[320px] md:w-[380px] h-7 md:h-8 rounded-lg border border-white bg-white/10 backdrop-blur-md outline-none text-center text-white placeholder-white/70 text-sm md:text-base font-semibold tracking-wider transition-all duration-300 focus:bg-white/20 focus:border-white focus:scale-105"
                  style={{ fontFamily: 'Arial MT Pro, Arial, sans-serif' }}
                  type="text"
                  name="input"
                  placeholder="1234567"
                  value={credentials.input}
                  onChange={handleInputChange}
                />
                {credentials.input.trim() && detectedLoginType && (
                  <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs text-white/80">
                    {detectedLoginType === "admin" ? "" : ""}
                  </div>
                )}
              </div>

              {(localError || authError) && (
                <div className="text-center text-red-200 text-sm bg-red-500/20 rounded-lg p-2 backdrop-blur-sm">
                  {localError || authError}
                </div>
              )}

              <div className="flex justify-center">
                <button
                  className="px-6 md:px-8 py-1 md:py-1.5 bg-gradient-to-r from-[#21385b] to-[#1a2f4a] text-white rounded-lg text-sm md:text-base shadow-xl hover:from-[#1a2f4a] hover:to-[#0f1f2e] transition-all duration-300 transform hover:scale-105 hover:shadow-2xl active:scale-95 disabled:opacity-70"
                  style={{ fontFamily: 'Lora, serif' }}
                  type="button"
                  onClick={handleLogin}
                  disabled={isLoading}
                >
                  {isLoading ? "Loading..." : "Login"}
                </button>
              </div>

              {isAuthenticated && (
                <div className="flex justify-center mt-4">
                  <button
                    className="px-4 py-2 text-white/70 text-sm hover:text-white transition-colors"
                    type="button"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showPasswordModal && detectedLoginType === "admin" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowPasswordModal(false)}
          />
          <div className="relative z-10 w-full max-w-sm mx-auto bg-white rounded-xl shadow-2xl p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">
              Enter Admin Password
            </h3>
            <input
              type="password"
              name="password"
              className="w-full h-12 rounded-lg border border-gray-300 px-4 outline-none focus:ring-2 focus:ring-[#21385b]"
              placeholder="Password"
              value={credentials.password}
              onChange={handleInputChange}
              onKeyPress={(e) => e.key === "Enter" && handleSubmitLogin()}
            />
            {(localError || authError) && (
              <div className="mt-3 text-sm text-red-600 text-center">
                {localError || authError}
              </div>
            )}
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={() => {
                  setShowPasswordModal(false);
                  setLocalError("");
                  setCredentials(prev => ({ ...prev, password: "" }));
                }}
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="button"
                className="px-5 py-2 rounded-md bg-[#21385b] text-white disabled:opacity-70 hover:bg-[#1a2f4a]"
                onClick={handleSubmitLogin}
                disabled={isLoading}
              >
                {isLoading ? "Signing in..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
import React, { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { verifyClientWithoutLogin } from "../../store/slices/authSlice";
import FooterWithLogout from "../../components/FooterWithLogout";

function ClientForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    licenseNumber: "",
    fullName: "",
    nationalIdOrPassport: "",
    nationality: "",
    dateOfBirth: "",
  });
  
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showContact, setShowContact] = useState(false);
  const isVerifyingRef = useRef(false);
  const verificationTimeoutRef = useRef(null);

  
  useEffect(() => {
    const preventBackNavigation = () => {
      window.history.pushState(null, "", window.location.href);
    };

    const handlePopState = (event) => {
   
      window.history.pushState(null, "", window.location.href);
    };

    preventBackNavigation();

   
    window.addEventListener("popstate", handlePopState);

   
    return () => {
      window.removeEventListener("popstate", handlePopState);
      if (verificationTimeoutRef.current) {
        clearTimeout(verificationTimeoutRef.current);
      }
    };
  }, []);

  const validateField = (name, value) => {
    switch (name) {
      case "licenseNumber":
        return value.trim() ? "" : "File Number is required";
      case "fullName":
        return value.trim() ? "" : "Full Name is required";
      case "nationalIdOrPassport":
        return value.trim() ? "" : "National ID or Passport is required";
      case "nationality":
        return value.trim() ? "" : "Nationality is required";
      case "dateOfBirth":
        return value.trim() ? "" : "Date of Birth is required";
      default:
        return "";
    }
  };

  const validateForm = (formData) => {
    const newErrors = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);
    
    // Clear error for this specific field
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    
    setError("");
    setSuccess("");

    
    if (verificationTimeoutRef.current) {
      clearTimeout(verificationTimeoutRef.current);
    }

   
    const formErrors = validateForm(nextForm);
    const isValid = Object.keys(formErrors).length === 0;

    if (isValid && !isVerifyingRef.current) {

      verificationTimeoutRef.current = setTimeout(async () => {
        try {
          isVerifyingRef.current = true;
          
    
          const result = await dispatch(verifyClientWithoutLogin(nextForm)).unwrap();
          
          
          navigate("/client/dashboard");
        } catch (err) {
          setError(typeof err === "string" ? err : "Verification failed");
        } finally {
          isVerifyingRef.current = false;
        }
      }, 2000); 
    }
  };


  return (
    <>
      <div className="min-h-screen">
        <header className="bg-white border-b border-gray-200">
          <div className="px-4 sm:px-6 lg:px-0 py-3 sm:py-4">
            <div className="flex items-center justify-between">
              <img
                src="https://www.canada.ca/etc/designs/canada/wet-boew/assets/sig-blk-en.svg"
                alt="Government of Canada"
                className="h-6 sm:h-8 md:h-10 lg:ml-4"
              />
            </div>
          </div>
        </header>

        <div className="h-0.5" style={{ backgroundColor: "#21385b" }}></div>

        <form className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-12 mt-4 sm:mt-6 lg:mt-8 max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg">
          <div className="space-y-3 sm:space-y-4">
         
            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              value={form.fullName}
              onChange={handleChange}
              className="w-full border rounded p-2 sm:p-3 text-sm sm:text-base"
            />
            {errors.fullName && <div className="text-red-600 text-xs sm:text-sm">{errors.fullName}</div>}
            
            <input
              type="text"
              name="nationalIdOrPassport"
              placeholder="National ID or Passport"
              value={form.nationalIdOrPassport}
              onChange={handleChange}
              className="w-full border rounded p-2 sm:p-3 text-sm sm:text-base"
            />
            {errors.nationalIdOrPassport && <div className="text-red-600 text-xs sm:text-sm">{errors.nationalIdOrPassport}</div>}
            
            <input
              type="text"
              name="nationality"
              placeholder="Nationality"
              value={form.nationality}
              onChange={handleChange}
              className="w-full border rounded p-2 sm:p-3 text-sm sm:text-base"
            />
            {errors.nationality && <div className="text-red-600 text-xs sm:text-sm">{errors.nationality}</div>}
            
            <input
              type="text"
              name="dateOfBirth"
              placeholder="Date of Birth"
              value={form.dateOfBirth}
              onChange={handleChange}
              className="w-full border rounded p-2 sm:p-3 text-sm sm:text-base"
            />
            {errors.dateOfBirth && <div className="text-red-600 text-xs sm:text-sm">{errors.dateOfBirth}</div>}
            
            <input
              type="text"
              name="licenseNumber"
              placeholder="File Number"
              value={form.licenseNumber}
              onChange={handleChange}
              className="w-full border rounded p-2 sm:p-3 text-sm sm:text-base"
            />
            {errors.licenseNumber && <div className="text-red-600 text-xs sm:text-sm">{errors.licenseNumber}</div>}


             {error && <div className="text-red-600 text-xs sm:text-sm">{error}</div>}
             {success && <div className="text-green-600 text-xs sm:text-sm">{success}</div>}
           </div>
         </form>

         <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-left text-xs sm:text-sm md:text-base text-gray-600 space-y-1 sm:space-y-2 max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg">
           <p className="whitespace-nowrap overflow-hidden text-ellipsis">
             Please complete all fields for verification. The system will verify your file number and personal information.
           </p>
           <p className="whitespace-nowrap overflow-hidden text-ellipsis">
             If you forgot your information or there was an error,
           </p>
           <p className="whitespace-nowrap overflow-hidden text-ellipsis">
             you can contact us by{' '}
             <button 
               onClick={() => setShowContact(!showContact)}
               className="text-blue-600 underline hover:text-blue-800 bg-transparent border-none cursor-pointer text-xs sm:text-sm md:text-base"
             >
               click here
             </button>
             .
           </p>
         </div>
       </div>

       <div className="mt-6 sm:mt-8 lg:mt-10 relative overflow-hidden min-h-[140px] sm:min-h-[160px] lg:min-h-[180px]">
         <div className={`absolute inset-0 px-8 sm:px-12 lg:px-16 transition-all duration-700 ease-in-out ${
           showContact 
             ? 'transform -translate-y-full opacity-0' 
             : 'transform translate-y-0 opacity-100'
         }`} style={{
           width: '100vw',
           marginLeft: 'calc(-50vw + 50%)',
           marginRight: 'calc(-50vw + 50%)'
         }}>
           <div className="max-w-7xl mx-auto">
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
               <div className="flex flex-col gap-3 sm:gap-4" style={{ fontFamily: 'Times Roman' }}>
                 <a href="https://www.canada.ca/en/social.html" target="_blank" rel="noopener noreferrer" className="underline text-sm sm:text-base lg:text-lg hover:text-blue-600 transition-colors">Social media</a>
                 <a href="https://www.canada.ca/en/government/about.html" target="_blank" rel="noopener noreferrer" className="underline text-sm sm:text-base lg:text-lg hover:text-blue-600 transition-colors">About Canada.ca</a>
                 <a href="https://www.canada.ca/en/transparency/terms.html" target="_blank" rel="noopener noreferrer" className="underline text-sm sm:text-base lg:text-lg hover:text-blue-600 transition-colors">Terms and conditions</a>
                 <a href="https://www.canada.ca/en/transparency/privacy.html" target="_blank" rel="noopener noreferrer" className="underline text-sm sm:text-base lg:text-lg hover:text-blue-600 transition-colors">Privacy</a>
               </div>
               <div className="flex justify-end lg:justify-end items-start lg:items-center -mt-12 lg:mt-0">
                 <img
                   src="https://www.canada.ca/etc/designs/canada/wet-boew/assets/wmms-blk.svg"
                   alt="Canada wordmark"
                   className="w-24 sm:w-28 lg:w-32 h-auto"
                 />
               </div>
             </div>
           </div>
         </div>

         <div className={`absolute inset-0 text-white py-6 px-4 sm:px-6 lg:px-8 transition-all duration-700 ease-in-out ${
           showContact 
             ? 'transform translate-y-0 opacity-100' 
             : 'transform translate-y-full opacity-0'
         }`} style={{ backgroundColor: '#21385b', fontFamily: 'Lora, serif' }}>
           <div className="container mx-auto max-w-7xl h-full flex items-center">
             <div className="flex flex-col space-y-4 items-start text-left max-w-md">
               <div className="flex items-center">
                 <svg className="w-5 h-5 sm:w-6 sm:h-6 mr-2 sm:mr-3" fill="currentColor" viewBox="0 0 24 24">
                   <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                 </svg>
                 <span className="text-base sm:text-lg">media@cic.gc.ca</span>
               </div>
               <div className="flex items-center">
                 <svg className="w-5 h-5 sm:w-6 sm:h-6 mr-2 sm:mr-3" fill="currentColor" viewBox="0 0 24 24">
                   <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
                 </svg>
                 <span className="text-base sm:text-lg">1-888-242-2100</span>
               </div>
             </div>
           </div>
         </div>
       </div>
    </>
  );
}

export default ClientForm;
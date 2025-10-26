import React, { useState, useEffect } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { adminAPI } from "../../services/api";
import { toast } from "react-hot-toast";
import Footer from "../../components/Footer";

const ClientStatement = () => {
  const { clientId } = useParams();
  const [searchParams] = useSearchParams();
  const [statement, setStatement] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentClientId, setCurrentClientId] = useState(null);


  useEffect(() => {
    const id = clientId || searchParams.get('clientId') || "6759ad123456789012345678";
    setCurrentClientId(id);

  }, [clientId, searchParams]);


  useEffect(() => {
    if (currentClientId) {
      loadClientStatement();
    }
  }, [currentClientId]);

  const loadClientStatement = async () => {
    if (!currentClientId) return;
    
    try {
      setLoading(true);
      setError("");

      const response = await adminAPI.getClient(currentClientId);
      const data = response?.data || response?.data?.client || {};
      setStatement(data.clientStatement || data.statement || "");

    } catch (err) {

   
      if (err?.response?.status !== 404) {
        setError("حدث خطأ أثناء تحميل بيان العميل");
        toast.error("Error loading client statement");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden" style={{backgroundColor: '#B4B4B4'}}>
      
       <div className="relative border-b border-[#21385b]">
        <div className="w-full px-6 py-4 flex items-center gap-6">
          
          <img
            src="https://www.canada.ca/etc/designs/canada/wet-boew/assets/sig-blk-en.svg"
            alt="Government of Canada"
            className="w-72 h-auto"
          />
        </div>
     
        <div className="h-0.5 bg-[#21385b]"></div>
      
        <div className="absolute left-0 bottom-0 translate-y-full bg-[#21385b] text-white px-4 py-2 text-sm font-medium">
          Client Statement
        </div>
      </div>
      <div className="w-full px-6 py-6">
      
        <div className="mb-6">
          {loading && (
            <div className="text-blue-600 text-center mb-4 p-2 bg-blue-50 rounded">
              جارٍ تحميل بيان العميل...
            </div>
          )}
          {error && (
            <div className="text-red-600 text-center mb-4 p-2 bg-red-50 rounded">
              {error}
            </div>
          )}
          
        </div>
      
        <div className="text-center mb-8">
          <h1 className="text-black font-bold text-lg tracking-wide">
            DUE TO THE SUBMISSION OF THE
            <br />
            ASYLUM APPLICATION
          </h1>
        </div>

       
        <div className="border-2 border-black mb-4">
          <div className="p-4" style={{backgroundColor: '#B4B4B4'}}>
            <div className="mt-2 min-h-[20rem] text-justify leading-relaxed whitespace-pre-wrap text-[15px]">
              {statement || ""}
            </div>
          </div>
        </div>

     
        <div style={{backgroundColor: '#B4B4B4'}}>
          <div style={{
            width: '100vw',
            marginLeft: 'calc(-50vw + 50%)',
            marginRight: 'calc(-50vw + 50%)',
            backgroundColor: '#B4B4B4',
            padding: '16px 32px',
            paddingLeft: 'calc(32px + max(0px, (100vw - 80rem) / 2))',
            paddingRight: 'calc(32px + max(0px, (100vw - 80rem) / 2))',
            minWidth: 'calc(100vw - max(0px, (100vw - 80rem) / 2) * 2)',
            maxWidth: '100vw'
          }}>
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                <div className="flex flex-col gap-3 sm:gap-4" style={{ fontFamily: 'Times Roman' }}>
                  <a href="https://www.canada.ca/en/social.html" target="_blank" rel="noopener noreferrer" className="underline text-sm sm:text-base lg:text-lg hover:text-blue-600 transition-colors">Social media</a>
                  <a href="https://www.canada.ca/en/government/about.html" target="_blank" rel="noopener noreferrer" className="underline text-sm sm:text-base lg:text-lg hover:text-blue-600 transition-colors">About Canada.ca</a>
                  <a href="https://www.canada.ca/en/transparency/terms.html" target="_blank" rel="noopener noreferrer" className="underline text-sm sm:text-base lg:text-lg hover:text-blue-600 transition-colors">Terms and conditions</a>
                  <a href="https://www.canada.ca/en/transparency/privacy.html" target="_blank" rel="noopener noreferrer" className="underline text-sm sm:text-base lg:text-lg hover:text-blue-600 transition-colors">Privacy</a>
        </div>
                <div className="flex justify-end lg:justify-end -mt-12 lg:mt-0 lg:items-end">
            <img
              src="https://www.canada.ca/etc/designs/canada/wet-boew/assets/wmms-blk.svg"
              alt="Canada wordmark"
                    className="w-24 sm:w-28 lg:w-32 h-auto"
            />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientStatement;

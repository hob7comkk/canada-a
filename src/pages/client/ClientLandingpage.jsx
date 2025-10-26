import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../../store/slices/authSlice";
import { toast } from "react-hot-toast";
import { stagesAPI } from "../../services/api";
import FooterWithLogout from "../../components/FooterWithLogout";

function FileTrackingWebsite() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((s) => s.auth);
  const clientId = auth?.user?._id || auth?.user?.id || auth?.user?.clientId;
  const [stages, setStages] = useState([]);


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
    };
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    toast.success("Logged out successfully");
    navigate("/logout");
  };

  useEffect(() => {
    const loadStages = async () => {
      if (!clientId) return;
      try {
        const res = await stagesAPI.getClientStages(clientId);
        const list = res?.data || [];
        setStages(Array.isArray(list) ? list : []);
      } catch {}
    };
    

    loadStages();
    
   
    const interval = setInterval(() => {
      if (clientId) {
        loadStages();
      }
    }, 5000);
    
    return () => clearInterval(interval);
  }, [clientId]);

  const computed = useMemo(() => {
    const total = stages.length;
    const active = stages.filter((s) => {
      const status = (s.stageStatus || s.status || "");
      return status === "under_review" || status === "completed";
    }).length;
    const percent = total ? Math.round((active / total) * 100) : 0;
    const rows = [];
    for (let i = 0; i < stages.length; i += 2) rows.push([stages[i], stages[i + 1]]);
    return { total, active, percent, rows };
  }, [stages]);

  const handleViewDetails = (stage) => {
    if (!stage) return;
    const mode = stage?.stageTemplateId?.mode;
    if (mode === "link" && stage?.link) {
      window.open(stage.link, "_blank");
      return;
    }
    const stageId = stage._id || stage.id;
    navigate(`/client/stage/${stageId}`, { state: { stage } });
  };

  return (
    <div className="min-h-screen overflow-x-hidden">
      
      
      <header className="bg-white border-b border-gray-200">
        <div className="px-2 sm:px-4 py-4">
          <div className="flex items-center justify-start">
            <img
              src="https://www.canada.ca/etc/designs/canada/wet-boew/assets/sig-blk-en.svg"
              alt="Government of Canada"
              className="h-6 sm:h-8 w-auto"
            />
          </div>
        </div>
      </header>

      <div className="h-1" style={{ backgroundColor: "#21385b" }}></div>

      <div className="bg-gray-600 inline-block">
        <div className="text-white text-lg sm:text-xs lg:text-lg px-3 py-1 text-sm"style={{ backgroundColor: "#21385b" }}>
          Track the application
        </div>
      </div>
      
       <div className="bg-white px-4 sm:px-6 lg:px-2 py-2">
         <a 
           href="https://www.canada.ca/en.html"
           target="_blank"
           rel="noopener noreferrer"
           className="text-[#21385b] hover:text-[#1a2d4a] text-m "
         >
           Main screen &gt;
         </a>
      </div>

      <div className="w-full relative">
        <img
          src="https://mcdn.wallpapersafari.com/medium/90/50/dAEBiX.jpg"
          alt="Background"
          className="w-full h-auto"
        />
        <div className="absolute inset-0  "></div>
        <div className="absolute inset-0 flex items-center justify-start pl-0">
          <div className="bg-gray-600 bg-opacity-80 px-4 sm:px-12 lg:px-8 py-2 sm:py-4 mt-6 sm:mt-20 lg:mt-28">
            <h1 className="text-lg sm:text-xl lg:text-4xl font-bold text-white"style={{ fontFamily: "Times New Roman, serif" }}>
              Official File Tracking Website
            </h1>
          </div>
        </div>
      </div>

      <div
        className="bg-white py-8 sm:py-12 px-4 sm:px-6 lg:px-8"
        style={{ fontFamily: "Times New Roman, serif" }}
      >
            <div className="max-w-auto mx-auto">
              <h2 className="text-xl sm:text-xl lg:text-6xl font-normal text-gray-700 mb-4 sm:mb-6 leading-relaxed">
            Welcome to the Immigration and Asylum File Tracking Website
          </h2>
            <p className="text-lg sm:text-lg lg:text-2xl  leading-relaxed mb-4 sm:mb-6 font-2xl text-gray-600">
            You can closely and continuously track your file through this
            website, which allows you to view all the stages your application
            goes through and stay informed about the updates and procedures
            carried out on it, based on the information received from the
            official authorities responsible for processing immigration and
            resettlement files.
          </p>
            <div className="w-full relative">
              <div 
                className="bg-yellow-50 px-4 sm:px-6 lg:px-8"
                style={{
                  width: '100vw',
                  marginLeft: 'calc(-50vw + 50%)',
                  marginRight: 'calc(-50vw + 50%)'
                }}
              >
                <p className="text-lg sm:text-lg lg:text-2xl leading-relaxed mb-4 sm:mb-6 font-normal text-gray-600">
            This is the official website for tracking the file status, and the
            data cannot be modified or altered in any way. All information is
            displayed directly from the official Canadian government
            authorities, in accordance with the file's status and the stage it
            is going through.
              </p>
              </div>
            </div>
            <p className="text-lg sm:text-lg lg:text-2xl  leading-relaxed mb-4 sm:mb-6 font-normal text-gray-600">
          Refugees are working hard to rebuild their lives in Canada, striving
           to create a better future for themselves and their families by integrating 
           into Canadian society, adapting to a new culture, and taking advantage of the
            opportunities available in education, employment, and housing, so they can live
             with dignity and contribute to the community that welcomed them.
          </p>
        </div>
      </div>

      <div className="w-full bg-white py-2 sm:py-3">
        <div className="w-full">
          <div className="relative w-full overflow-hidden" style={{ paddingBottom: '40%' }}>
            <iframe
              className="absolute top-0 left-0 w-full h-full"
              src="https://www.youtube.com/embed/xHjlzlS_7Ns"
              title="Citizenship and Immigration Canada Video"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      </div>

      <div
        className="bg-white py-6 sm:py-8 px-4 sm:px-6 lg:px-8"
        style={{ fontFamily: "Times New Roman, serif" }}
      >
        <div className="max-w-auto mx-auto">
          <div className="mb-4">
            <h2 className="text-2xl sm:text-lg lg:text-4xl font-semibold text-[#21385b]">
              Case Stages
            </h2>
          </div>
          <p className="text-lg sm:text-xl lg:text-3xl  leading-relaxed font-normal text-gray-600">
            The percentage represents the number of stages completed out of the
            total stages of file processing with the Canadian government.
          </p>

          <div className="max-w-4xl mx-auto">
          <div className="mt-6 sm:mt-8">
              <div className="flex items-start justify-center">
                <div className="flex flex-col w-full max-w-2xl lg:max-w-5xl mx-auto px-2 sm:px-4">
                  <div className="mb-3 flex justify-center transform translate-x-3 sm:translate-x-4 lg:translate-x-20">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-gray-300 flex items-center justify-center relative">
                      <div className="text-sm sm:text-lg font-semibold">{computed.percent}%</div>
                    </div>
                  </div>
                  <div className="flex mb-6 justify-center transform translate-x-3 sm:translate-x-4 lg:translate-x-20">
                    <button
                      type="button"
                      onClick={() => {
                        if (clientId) {
                          navigate(`/client/more-details/${clientId}`);
                        }
                      }}
                      className="bg-[#21385b] hover:bg-[#1a2d4a] text-white text-sm sm:text-base lg:text-lg px-6 sm:px-8 lg:px-10 py-2 sm:py-2.5 lg:py-3 rounded-sm tracking-wider transition-colors font-semibold shadow-md hover:shadow-lg"
                    >
                      FILE MEMBERS
                    </button>
                  </div>

                  <div className="flex items-start gap-1 sm:gap-3 justify-center">
                    <div className="relative flex flex-col gap-3 sm:gap-4 flex-shrink-0">
                      <div className="absolute left-1/2 -translate-x-1/2 w-[2px] bg-gray-400" style={{ top: '65px', bottom: '65px' }}></div>
                      
                      {(() => {
                        let completedCount = 0;
                        computed.rows.forEach(row => {
                          const leftCompleted = (row[0]?.stageStatus || row[0]?.status) === "completed";
                          const rightCompleted = (row[1]?.stageStatus || row[1]?.status) === "completed";
                          if (leftCompleted && rightCompleted) {
                            completedCount++;
                          }
                        });
                        
                        if (completedCount > 0) {
                          const totalRows = computed.rows.length;
                          const heightPercent = (completedCount / totalRows) * 100;
                          
                          return (
                            <div 
                              className="absolute left-1/2 -translate-x-1/2 w-[2px] bg-green-500"
                              style={{
                                top: '65px',
                                height: `calc(${heightPercent}% * 0.95)`
                              }}
                            ></div>
                          );
                        }
                        return null;
                      })()}
                      
                      {computed.rows.map((pair, rowIdx) => {
                        const leftStage = pair[0];
                        const rightStage = pair[1];
                        const leftStatus = (leftStage?.stageStatus || leftStage?.status || "");
                        const rightStatus = (rightStage?.stageStatus || rightStage?.status || "");
                        const leftCompleted = leftStatus === "completed";
                        const rightCompleted = rightStatus === "completed";
                        const bothCompleted = leftCompleted && rightCompleted;
                        
                        let isCurrentStage = false;
                        
                        const completedRowsCount = computed.rows.slice(0, rowIdx).filter((prevPair) => {
                          const prevLeftStatus = (prevPair[0]?.stageStatus || prevPair[0]?.status || "");
                          const prevRightStatus = (prevPair[1]?.stageStatus || prevPair[1]?.status || "");
                          return prevLeftStatus === "completed" && prevRightStatus === "completed";
                        }).length;
                        
                        if (completedRowsCount === 0 && rowIdx === 0) {
                          const leftUnderReview = leftStatus === "under_review";
                          const rightUnderReview = rightStatus === "under_review";
                          isCurrentStage = !bothCompleted && (leftUnderReview || rightUnderReview);
                        } else if (completedRowsCount === rowIdx && !bothCompleted) {
                          isCurrentStage = true;
                        }
                        
                        return (
                          <div key={`marker_${rowIdx}`} className="flex items-center justify-center h-28 sm:h-32 lg:h-40">
                            {isCurrentStage ? (
                              <div className="relative w-12 h-12 sm:w-20 sm:h-20 md:w-24 md:h-24 flex-shrink-0 flex items-center justify-center">
                                <div 
                                  className="absolute inset-0 w-full h-full"
                                  style={{
                                    backgroundImage: 'url(/images/WhatsAppVideo2025-09-23at3.22.23PM-ezgif.com-video-to-gif-converter.gif)',
                                    backgroundSize: 'contain',
                                    backgroundPosition: 'center',
                                    backgroundRepeat: 'no-repeat',
                                    mixBlendMode: 'multiply',
                                    filter: 'brightness(0.9) contrast(1.5) saturate(1.4)'
                                  }}
                                ></div>
                                <div 
                                  className="absolute top-1/2 w-7 h-7 sm:w-12 sm:h-12 md:w-14 md:h-14"
                                  style={{
                                    left: 'calc(50% + 2px)',
                                    transform: 'translate(-50%, -50%)',
                                    backgroundImage: 'url(/images/WhatsAppVideo2025-09-23at3.22.28PM-ezgif.com-video-to-gif-converter.gif)',
                                    backgroundSize: 'contain',
                                    backgroundPosition: 'center',
                                    backgroundRepeat: 'no-repeat',
                                    mixBlendMode: 'multiply',
                                    filter: 'brightness(0.7) contrast(2.5) saturate(2)'
                                  }}
                                ></div>
                              </div>
                            ) : (
                              <div className={`relative w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 rounded-full border-2 flex-shrink-0 ${
                                bothCompleted 
                                  ? 'bg-green-500 border-green-600' 
                                  : 'bg-gray-400 border-gray-500'
                              }`}>
                                {bothCompleted && (
                                  <div className="absolute inset-0 flex items-center justify-center">
                                    <img 
                                      src="/images/اشارة صح خلفية شفافة.gif"
                                      alt="Check"
                                      className="w-5 h-5 xs:w-5 xs:h-5 sm:w-7 sm:h-7 md:w-7 md:h-7 lg:w-9 lg:h-9"
                                      style={{ 
                                        objectFit: 'contain',
                                        margin: 'auto',
                                        transform: 'translateY(8%)'
                                      }}
                                    />
                                </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-col gap-3 sm:gap-4 flex-1">
                      {computed.rows.map((pair, rowIdx) => {
                        return (
                          <div key={`row_${rowIdx}`} className="grid grid-cols-2 gap-2 sm:gap-3 md:gap-4">
                        {pair.map((stg, colIdx) => {
                          const idx = rowIdx * 2 + colIdx;
                              if (!stg) return <div key={`empty_${idx}`} className="w-full h-32 min-h-32" />;
                          const status = (stg?.stageStatus || stg?.status || "");
                          const isCompleted = status === "completed";
                          const isUnderReview = status === "under_review";
                          const isSuspended = status === "suspended";
                          const canOpen = isCompleted || isUnderReview || isSuspended;
                          const title = stg?.stageTemplateId?.titleEn || stg?.title || `Stage ${idx + 1}`;
                          return (
                            <div key={`stage_${idx}`} className="flex items-center">
                                  <div className={`w-full h-28 sm:h-32 lg:h-40 text-white rounded shadow-md hover:shadow-lg transition-all duration-300 px-2 sm:px-3 lg:px-5 py-2 sm:py-3 lg:py-4 flex flex-col items-center justify-center ${isCompleted ? 'bg-gradient-to-br from-[#21385b] to-[#21385b]' : isUnderReview ? 'bg-gradient-to-br from-green-700 to-green-700' : isSuspended ? 'bg-gradient-to-br from-red-700 to-red-700' : 'bg-gradient-to-br from-[#b4b4b4] to-[#b4b4b4]'}`}>
                                    <div className="text-xs sm:text-sm lg:text-lg font-medium mb-2 lg:mb-3 text-center leading-tight flex-1 flex items-center justify-center px-1">{title}</div>
                                    <button
                                      className={`text-white text-xs sm:text-sm lg:text-base px-2 sm:px-3 lg:px-5 py-1 sm:py-2 lg:py-2.5 rounded transition-all duration-300 w-full max-w-24 sm:max-w-28 lg:max-w-36 ${canOpen ? 'bg-[#1b2d49] hover:bg-[#1a2d4a] hover:scale-105 cursor-pointer shadow-sm' : 'bg-gray-500 opacity-60 cursor-not-allowed'}`}
                                      disabled={!canOpen}
                                      onClick={() => {
                                        if (!canOpen) return;
                                        if (stg?.stageTemplateId?.mode === "full" || (stg?.stageTemplateId?.mode === "link" && stg?.link)) {
                                          handleViewDetails(stg);
                                        }
                                      }}
                                    >
                                      View Details
                                    </button>
                                    {isUnderReview && (
                                      <div className="flex justify-center items-center mt-2 space-x-1">
                                        <div className="w-1 h-1 bg-white rounded-full animate-pulse"></div>
                                        <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                                        <div className="w-2 h-2 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                                        <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.6s' }}></div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
          </div>
        </div>
      </div>
      </div>
      <div
        className="bg-white py-8 sm:py-12 px-4 sm:px-6 lg:px-8"
        style={{ fontFamily: "Times New Roman, serif" }}
      >
        <div className="max-w-auto mx-auto">
          <div className="space-y-4 sm:space-y-6 text-lg sm:text-xl text-gray-700 leading-relaxed">
            <p>
              Upon the client's arrival in Canada, the current file tracking journey will be considered fully and conclusively completed.
            </p>
            <p>
              At this stage, all updates and notifications provided by this system will come to an end, and the tracking will no longer be active or accessible, as it will be permanently cancelled.
            </p>
            <p>
              In order to continue following up on their procedures and next steps within Canada, the client will be required to download the official government application through the following link:{" "}
              <a 
                href="#" 
                className="text-blue-600 underline hover:text-blue-800"
                onClick={(e) => {
                  e.preventDefault();
                  window.open("https://www.canada.ca/en/mobile.html", "_blank");
                }}
              >
                Click Here
              </a>
            </p>
            <p>
              This government application enables the client to access the most up-to-date official information and to track their processes and services in a secure and reliable manner.
            </p>
            <p>
              It ensures that they remain directly connected with the official Canadian authorities, while also providing the necessary guidance and support to help them build a new life and settle successfully in Canadian society.
            </p>
          </div>

          <FooterWithLogout onLogout={handleLogout} />
        </div>
      </div>
    </div>
  );
}

export default FileTrackingWebsite;

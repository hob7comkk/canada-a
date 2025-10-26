import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { stagesAPI } from "../../services/api";
import Footer from "../../components/Footer";

function FileTrackingDetails() {
  const { stageId } = useParams();
  const location = useLocation();
  const auth = useSelector((s) => s.auth);
  const clientId = auth?.user?._id || auth?.user?.id || auth?.user?.clientId;

  const [stage, setStage] = useState(location.state?.stage || null);
  const [loading, setLoading] = useState(!location.state?.stage);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    if (!clientId || !stageId) return;
    
    const load = async (isAutoRefresh = false) => {
      try {
        if (!isAutoRefresh) setLoading(true);
        setError("");
        const res = await stagesAPI.getClientStages(clientId);
        const list = res?.data?.stages || res?.data || [];
        const found = (Array.isArray(list) ? list : []).find((s) => (s._id || s.id) === stageId);
        setStage(found || null);
        setLastUpdated(new Date());
        if (!found && !isAutoRefresh) setError("Stage not found");
      } catch (e) {
        if (!isAutoRefresh) setError("Failed to load stage");
      } finally {
        if (!isAutoRefresh) setLoading(false);
      }
    };
    

    if (!stage) {
      load();
    }
    

    const interval = setInterval(() => {
      load(true); 
    }, 5000);
    
    return () => clearInterval(interval);
  }, [clientId, stageId]);

  const ui = useMemo(() => {
    const template = stage?.stageTemplateId || {};
    const title = template?.titleEn || template?.nameAr || template?.name || "Stage Details";
    const headline = stage?.headline || stage?.details?.headline || title;
    const flagUrl = template?.flagUrl || "https://www.canada.ca/etc/designs/canada/wet-boew/assets/wmms-blk.svg";
    const details = stage?.details || {};
    const statusText = (details?.stageStatus || stage?.stageStatus || stage?.status || "").replace(/_/g, " ");
    const stageName = details?.stage || title;
    return { title, stageName, headline, flagUrl, statusText, details };
  }, [stage]);

  const formatValue = (value) => {
    if (value == null) return "";
    if (typeof value === "string") return value;
    if (Array.isArray(value)) return value.filter(Boolean).join("\n");
    if (typeof value === "object") return ""; 
    return String(value);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading stage details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg">{error}</p>
        </div>
      </div>
    );
  }

  if (!stage) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-700 text-lg">No details available for this stage.</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden"
      style={{ fontFamily: "Times New Roman, serif" }}
    >
      <div 
        className="relative border-b border-[#21385b]"
        style={{
          width: '100vw',
          marginLeft: 'calc(-50vw + 50%)',
          marginRight: 'calc(-50vw + 50%)'
        }}
      >
        <div className="w-full px-6 py-4 flex items-center gap-6">
          <img
            src="https://www.canada.ca/etc/designs/canada/wet-boew/assets/sig-blk-en.svg"
            alt="Government of Canada"
            className="w-72 h-auto"
          />
        </div>
        <div 
          className="h-0.5 bg-[#21385b]"
          style={{
            width: '100vw',
            marginLeft: 'calc(-50vw + 50%)',
            marginRight: 'calc(-50vw + 50%)'
          }}
        ></div>
        <div className="absolute left-0 bottom-0 translate-y-full bg-[#21385b] text-white px-4 py-2 text-sm font-medium">
          details
        </div>
        <div className="absolute right-4 bottom-0 translate-y-full bg-gray-600 text-white px-2 py-1 text-xs">
          Last updated: {lastUpdated.toLocaleTimeString()}
        </div>
      </div>

      <div 
        className="bg-white p-2"
        style={{
          width: '100vw',
          marginLeft: 'calc(-50vw + 50%)',
          marginRight: 'calc(-50vw + 50%)'
        }}
      >
        <div className="w-full max-w-6xl mx-auto">
          <div className="flex justify-between items-start mb-8">
            <div className="flex-1">
              <div className="flex items-center justify-between gap-1 mb-6">
                <h2 className="text-xl sm:text-lg md:text-3xl lg:text-4xl font-bold text-black tracking-tight mb-4 mt-8 sm:mt-0">
                  {ui.headline}
                </h2>
                <div className="shrink-0">
                  <img
                    src={ui.flagUrl}
                    alt="Stage Logo"
                    className="w-32 sm:w-40 md:w-56 lg:w-64 h-auto object-contain"
                  />
                </div>
              </div>

              <div className="space-y-4 text-base md:text-lg text-gray-800 leading-relaxed">
                {(() => {
                  const customDesc = stage?.customDescription;
                  if (customDesc && customDesc.trim() !== "") {
                    return (
                      <div className="whitespace-pre-wrap text-justify break-words">
                        {customDesc}
                      </div>
                    );
                  }
                  
                  const originalDesc = ui.details?.description || stage?.stageTemplateId?.description;
                  if (originalDesc) {
                    return (
                      <div className="whitespace-pre-wrap text-justify break-words">
                        {originalDesc}
                      </div>
                    );
                  }
                  
                  return (
                    <p className="text-justify">
                      This stage is part of your official application processing. Details below reflect the
                      latest information provided by the responsible authorities.
                    </p>
                  );
                })()}
              </div>
            </div>
          </div>
          <div 
            className="mt-4 sm:mt-6 border-t-2 border-[#21385b] pt-8 mb-8"
            style={{
              width: '100vw',
              marginLeft: 'calc(-50vw + 50%)',
              marginRight: 'calc(-50vw + 50%)'
            }}
          >
            <div className="max-w-6xl mx-auto px-6 md:px-20">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-700">
                    Responsible Authority
                  </span>
                  <span className="text-gray-700">{ui.details?.responsibleAuthority || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-700">Stage</span>
                  <span className="text-gray-700">{ui.details?.stage || "-" }</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-700">
                    Stage Status
                  </span>
                  <span className="text-gray-700">{ui.statusText || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-700">
                    Internal Reference Number
                  </span>
                  <span className="text-gray-700">{ui.details?.internalReferenceNumber || "-"}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-700">
                    Temporary Tracking Number
                  </span>
                  <span className="text-gray-700">{ui.details?.temporaryTrackingNumber || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-700">
                    Start Date
                  </span>
                  <span className="text-gray-700">{(() => {
                    const date = ui.details?.startDate;
                    if (!date) return "-";
                    if (typeof date === 'string' && date !== "Invalid Date") return date;
                    try {
                      const parsed = new Date(date);
                      if (!isNaN(parsed.getTime())) return parsed.toLocaleDateString();
                    } catch (e) {}
                    return date; 
                  })()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-700">
                    Completion Date
                  </span>
                  <span className="text-gray-700">{(() => {
                    const date = ui.details?.completionDate;
                    if (!date) return "-";
                    if (typeof date === 'string' && date !== "Invalid Date") return date;
                    try {
                      const parsed = new Date(date);
                      if (!isNaN(parsed.getTime())) return parsed.toLocaleDateString();
                    } catch (e) {}
                    return date; 
                  })()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-700">
                    Authorized by
                  </span>
                  <span className="text-gray-700">{ui.details?.authorizedBy || "-"}</span>
                </div>
                
                {(stage?.stageTemplateId?.nameAr?.includes("تثبيت الملف") || 
                  stage?.stageTemplate?.nameAr?.includes("تثبيت الملف") ||
                  stage?.stageTemplateId?.name?.includes("File Confirmation") ||
                  stage?.stageTemplate?.name?.includes("File Confirmation")) && (
                  <>
                    <div className="flex justify-between">
                      <span className="font-semibold text-gray-700">
                        Payment Entity
                      </span>
                      <span className="text-gray-700">{ui.details?.paymentEntity || "-"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold text-gray-700">
                        Required Amount
                      </span>
                      <span className="text-gray-700">{ui.details?.requiredAmount || "-"}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div 
            className="border-t-2 border-[#21385b] pt-6 mb-10"
            style={{
              width: '100vw',
              marginLeft: 'calc(-50vw + 50%)',
              marginRight: 'calc(-50vw + 50%)'
            }}
          >
            <div className="max-w-6xl mx-auto px-6 md:px-20">
              <div className="space-y-8">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">•</span>
                    <span className="text-lg font-semibold">Asylum Seeker – Actions</span>
                    <span className="inline-flex items-center justify-center w-5 h-5 border-2 border-[#21385b] text-green-600 leading-none">✓</span>
                  </div>
                  <div className="ml-6">
                    {(() => {
                      const actions = stage?.actions ?? ui.details?.actions;
                      const text = (typeof actions === "object" && actions?.asylumSeekerActions)
                        ? actions.asylumSeekerActions
                        : (typeof actions === "string" ? actions : "");
                      return (
                        <div className="w-full sm:w-4/5 md:w-[28rem] max-w-full p-3 border-2 border-[#21385b] text-right text-lg bg-white whitespace-pre-line min-h-12">
                          {formatValue(text) }
                        </div>
                      );
                    })()}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">•</span>
                    <span className="text-lg font-semibold">Lawyer – Actions</span>
                    <span className="inline-flex items-center justify-center w-5 h-5 border-2 border-[#21385b] text-green-600 leading-none">✓</span>
                  </div>
                  <div className="ml-6">
                    {(() => {
                      const actions = stage?.actions ?? ui.details?.actions;
                      const text = (typeof actions === "object" && actions?.lawyerActions)
                        ? actions.lawyerActions
                        : "";
                      return (
                        <div className="w-full sm:w-4/5 md:w-[28rem] max-w-full p-3 border-2 border-[#21385b] text-right text-lg bg-white whitespace-pre-line min-h-12">
                          {formatValue(text) }
                        </div>
                      );
                    })()}
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <span className="text-lg">•</span>
                  <span className="text-lg font-semibold">Notes</span>
                </div>

                <div className="ml-6">
                  {(() => {
                    const notes = stage?.notes ?? ui.details?.notes;
                    if (loading) return <div className="w-full min-h-32 p-3 border-2 border-[#21385b] text-lg bg-white"></div>;
                    if (!notes) return <div className="w-full min-h-32 p-3 border-2 border-[#21385b] text-lg bg-white"></div>;
                    if (typeof notes === "object" && !Array.isArray(notes)) {
                      return (
                        <div className="space-y-2">
                          {Object.entries(notes).map(([key, val]) => (
                            <div key={key} className="w-full p-3 border-2 border-[#21385b] text-lg bg-white whitespace-pre-line">
                              {formatValue(val)}
                            </div>
                          ))}
                        </div>
                      );
                    }
                    return (
                      <div className="w-full min-h-32 p-3 border-2 border-[#21385b] text-lg bg-white whitespace-pre-line">
                        {formatValue(notes)}
                  </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>

          <div 
            className="border-t-2 border-[#21385b] pt-6 mb-8"
            style={{
              width: '100vw',
              marginLeft: 'calc(-50vw + 50%)',
              marginRight: 'calc(-50vw + 50%)'
            }}
          >
            <div className="max-w-xl sm:max-w-xl md:max-w-3xl lg:max-w-6xl mx-auto px-2 sm:px-2">
              <p className="text-base sm:text-lg leading-relaxed">
                This document has been issued by Immigration, Refugees and
              </p>
              <p className="text-base sm:text-lg leading-relaxed">
                Citizenship Canada (IRCC) and reflects the current stage of the
              </p>
              <p className="text-base sm:text-lg leading-relaxed">resettlement file as of the date of its issuance.</p>
            </div>
          </div>

          <div 
            className="mt-12 mb-8"
            style={{
              width: '100vw',
              marginLeft: 'calc(-50vw + 50%)',
              marginRight: 'calc(-50vw + 50%)'
            }}
          >
            <Footer />
          </div>
        </div>
      </div>
    </div>
  );
}

export default FileTrackingDetails;


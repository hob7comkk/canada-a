import React, { useState, useEffect } from "react";
import { stagesAPI } from "../../services/api";

const StepRow = ({
  label,
  isChecked = false,
  onStatusToggle,
  onCheckToggle,
  canCheck = true,
  onDetailsClick,
  stageData,
}) => {
  const showBtnClassActive = "px-3 py-1 rounded bg-[#6b2d2d] text-white text-sm"; // red when active
  const showBtnClassInactive = "px-3 py-1 rounded bg-[#1e4d2b] text-white text-sm"; // green when inactive
  const detailsBtnClass = "px-3 py-1 rounded bg-[#21385b] text-white text-sm";

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex-1 text-right">
        <div className="flex items-center gap-2 mb-2">
          <div
            className={`w-5 h-5 bg-white relative border-2 border-gray-400 rounded ${
              canCheck ? "cursor-pointer" : "cursor-not-allowed opacity-50"
            }`}
            onClick={canCheck ? onCheckToggle : undefined}
          >
            {isChecked && (
              <div className="absolute inset-0 flex items-center justify-center text-green-600 font-bold text-lg">
                ✓
              </div>
            )}
          </div>
          <div>{label}</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            className={isChecked ? showBtnClassActive : showBtnClassInactive}
            onClick={onStatusToggle}
          >
            {isChecked ? 'إخفاء' : 'إظهار'}
          </button>
          <button 
            className={detailsBtnClass}
            onClick={() => onDetailsClick(stageData)}
          >
            تفاصيل
          </button>
        </div>
      </div>
    </div>
  );
};

const Column = ({ items, onStatusToggleItem, onCheckToggleItem, canCheckItems, onDetailsClick }) => (
  <div className="space-y-4">
    {items.map((item, idx) => (
      <StepRow
        key={idx}
        label={item.label}
        isChecked={item.isChecked}
        onStatusToggle={() => onStatusToggleItem(idx)}
        onCheckToggle={() => onCheckToggleItem(idx)}
        canCheck={canCheckItems[idx]}
        onDetailsClick={onDetailsClick}
        stageData={item.stageData}
      />
    ))}
  </div>
);

// Modal component for stage details
const StageDetailsModal = ({ isOpen, onClose, stageData, onSave }) => {
  const [formData, setFormData] = useState({
    status: "",
    details: {
      responsibleAuthority: "",
      stage: "",
      stageStatus: "",
      internalReferenceNumber: "",
      temporaryTrackingNumber: "",
      startDate: "",
      completionDate: "",
      authorizedBy: "",
      paymentEntity: "",
      requiredAmount: ""
    },
    notes: "",
    customDescription: "",
    actions: {
      asylumSeekerActions: "",
      lawyerActions: ""
    }
  });

  useEffect(() => {
    if (stageData) {
      setFormData({
        status: stageData.stageStatus || stageData.status || "pending",
        details: {
          responsibleAuthority: stageData.details?.responsibleAuthority || "",
          stage: stageData.details?.stage || "",
          stageStatus: (() => {
            const s = stageData.details?.stageStatus;
            const allowed = ["pending","under_review","completed","suspended"];
            return allowed.includes((s || '').toLowerCase()) ? (s || '').toLowerCase() : (stageData.stageStatus || 'pending');
          })(),
          internalReferenceNumber: stageData.details?.internalReferenceNumber || "",
          temporaryTrackingNumber: stageData.details?.temporaryTrackingNumber || "",
          startDate: (() => {
            const date = stageData.details?.startDate;
            if (date === null || date === undefined) return "";
            if (typeof date === 'string') {
              if (date === "Invalid Date" || date === "undefined" || date === "null") return "";
              return date;
            }
            if (date instanceof Date && !isNaN(date)) return date.toISOString().split('T')[0];
            return "";
          })(),
          completionDate: (() => {
            const date = stageData.details?.completionDate;
            if (date === null || date === undefined) return "";
            if (typeof date === 'string') {
              if (date === "Invalid Date" || date === "undefined" || date === "null") return "";
              return date;
            }
            if (date instanceof Date && !isNaN(date)) return date.toISOString().split('T')[0];
            return "";
          })(),
          authorizedBy: stageData.details?.authorizedBy || "",
          paymentEntity: stageData.details?.paymentEntity || "",
          requiredAmount: stageData.details?.requiredAmount || ""
        },
        notes: stageData.notes || "",
        customDescription: stageData.customDescription || "",
        actions: {
          asylumSeekerActions: stageData.actions?.asylumSeekerActions || "",
          lawyerActions: stageData.actions?.lawyerActions || ""
        }
      });
    }
  }, [stageData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await onSave(stageData._id, formData);
      onClose();
    } catch (err) {
      alert('فشل في حفظ البيانات. يرجى المحاولة مرة أخرى.');
    }
  };

  if (!isOpen) return null;

  // Check if stage has a link
  const hasLink = stageData?.stageTemplateId?.link || stageData?.stageTemplate?.link || stageData?.link;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">تفاصيل المرحلة</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {hasLink ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">حالة المرحلة</label>
                <select
                  value={formData.details.stageStatus}
                  onChange={(e) => setFormData({
                    ...formData,
                    details: { ...formData.details, stageStatus: e.target.value }
                  })}
                  className="w-full p-2 border rounded bg-white"
                >
                  <option value="under_review">جاري المراجعة</option>
                  <option value="completed">مكتمل</option>
                  <option value="suspended">معلق</option>
                </select>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">الجهة المسؤولة</label>
                  <input
                    type="text"
                    value={formData.details.responsibleAuthority}
                    onChange={(e) => setFormData({
                      ...formData, 
                      details: { ...formData.details, responsibleAuthority: e.target.value }
                    })}
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">المرحلة</label>
                  <input
                    type="text"
                    value={formData.details.stage}
                    onChange={(e) => setFormData({
                      ...formData,
                      details: { ...formData.details, stage: e.target.value }
                    })}
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">حالة المرحلة</label>
                  <select
                    value={formData.details.stageStatus}
                    onChange={(e) => setFormData({
                      ...formData,
                      details: { ...formData.details, stageStatus: e.target.value }
                    })}
                    className="w-full p-2 border rounded bg-white"
                  >
                    <option value="under_review">جاري المراجعة</option>
                    <option value="completed">مكتمل</option>
                    <option value="suspended">معلق</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">رقم المرجع الداخلي</label>
                  <input
                    type="text"
                    value={formData.details.internalReferenceNumber}
                    onChange={(e) => setFormData({
                      ...formData,
                      details: { ...formData.details, internalReferenceNumber: e.target.value }
                    })}
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">رقم التتبع المؤقت</label>
                  <input
                    type="text"
                    value={formData.details.temporaryTrackingNumber}
                    onChange={(e) => setFormData({
                      ...formData,
                      details: { ...formData.details, temporaryTrackingNumber: e.target.value }
                    })}
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">تاريخ البداية</label>
                  <input
                    type="text"
                    value={formData.details.startDate}
                    onChange={(e) => setFormData({
                      ...formData, 
                      details: { ...formData.details, startDate: e.target.value }
                    })}
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">تاريخ الإنجاز</label>
                  <input
                    type="text"
                    value={formData.details.completionDate}
                    onChange={(e) => setFormData({
                      ...formData, 
                      details: { ...formData.details, completionDate: e.target.value }
                    })}
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">مخول من قبل</label>
                  <input
                    type="text"
                    value={formData.details.authorizedBy}
                    onChange={(e) => setFormData({
                      ...formData, 
                      details: { ...formData.details, authorizedBy: e.target.value }
                    })}
                    className="w-full p-2 border rounded"
                  />
                </div>
                
                
                {(stageData?.stageTemplateId?.nameAr?.includes("تثبيت الملف") || 
                  stageData?.stageTemplate?.nameAr?.includes("تثبيت الملف") ||
                  stageData?.stageTemplateId?.name?.includes("File Confirmation") ||
                  stageData?.stageTemplate?.name?.includes("File Confirmation")) && (
                  <>
                    <div>
                      <label className="block text-sm font-medium mb-2">جهة الدفع</label>
                      <input
                        type="text"
                        value={formData.details.paymentEntity}
                        onChange={(e) => setFormData({
                          ...formData, 
                          details: { ...formData.details, paymentEntity: e.target.value }
                        })}
                        className="w-full p-2 border rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2"> المبلغ المطلوب</label>
                      <input
                        type="text"
                        value={formData.details.requiredAmount}
                        onChange={(e) => setFormData({
                          ...formData, 
                          details: { ...formData.details, requiredAmount: e.target.value }
                        })}
                        className="w-full p-2 border rounded"
                      />
                    </div>
                  </>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">الملاحظات</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full p-2 border rounded h-20"
                />
              </div>

                <div>
                 <label className="block text-sm font-medium mb-2">النص الأصلي للمرحلة</label>
                 <div className="w-full p-3 border rounded bg-gray-50 min-h-[80px]" dir="ltr">
                   <p className="text-sm text-gray-700 whitespace-pre-wrap text-left">
                     {stageData?.stageTemplateId?.descriptionAr || 
                      stageData?.stageTemplateId?.description || 
                      stageData?.stageTemplate?.descriptionAr || 
                      stageData?.stageTemplate?.description || 
                      "لا يوجد وصف أصلي لهذه المرحلة"}
                   </p>
                 </div>
                 <p className="text-xs text-gray-500 mt-1">
                   هذا هو النص العام للمرحلة 
                 </p>
               </div>

               <div>
                 <label className="block text-sm font-medium mb-2">نص مخصص للمرحلة</label>
                 <textarea
                   value={formData.customDescription}
                   onChange={(e) => setFormData({ ...formData, customDescription: e.target.value })}
                   className="w-full p-2 border rounded h-24 text-left"
                   dir="ltr"
                 />
                 <p className="text-xs text-gray-500 mt-1">
                   هذا النص سيظهر لهذا العميل فقط بدلاً من النص العام للمرحلة
                 </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">إجراءات طالب اللجوء</label>
                  <textarea
                    value={formData.actions.asylumSeekerActions}
                    onChange={(e) => setFormData({
                      ...formData,
                      actions: { ...formData.actions, asylumSeekerActions: e.target.value }
                    })}
                    className="w-full p-2 border rounded h-24"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">إجراءات المحامي</label>
                  <textarea
                    value={formData.actions.lawyerActions}
                    onChange={(e) => setFormData({
                      ...formData,
                      actions: { ...formData.actions, lawyerActions: e.target.value }
                    })}
                    className="w-full p-2 border rounded h-24"
                  />
                </div>
              </div>
            </>
          )}

          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-500 text-white rounded"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded"
            >
              حفظ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Timeline = ({ leftItems, rightItems }) => {
  const getTimelineMarkers = () => {
    const markers = [];
    const maxLength = Math.max(leftItems.length, rightItems.length);

    for (let i = 0; i < maxLength; i++) {
      const leftStage = leftItems[i]?.stageData;
      const rightStage = rightItems[i]?.stageData;
      
      const leftStatus = leftStage?.stageStatus || leftStage?.status || "pending";
      const rightStatus = rightStage?.stageStatus || rightStage?.status || "pending";
      
      const leftCompleted = leftStatus === "completed";
      const rightCompleted = rightStatus === "completed";

      if (leftCompleted && rightCompleted) {
        markers.push({ type: "completed", icon: "check" });
      } else {
        markers.push({ type: "pending", icon: "dot" });
      }
    }

    let currentStageIndex = -1;
    
    const completedCount = markers.filter(m => m.type === "completed").length;
    
    if (completedCount === 0) {
      const leftStage = leftItems[0]?.stageData;
      const rightStage = rightItems[0]?.stageData;
      const leftStatus = leftStage?.stageStatus || leftStage?.status || "pending";
      const rightStatus = rightStage?.stageStatus || rightStage?.status || "pending";
      
      if (leftStatus === "under_review" || rightStatus === "under_review" || 
          leftStatus === "completed" || rightStatus === "completed") {
        currentStageIndex = 0;
      }
    } else {
      if (completedCount < maxLength) {
        currentStageIndex = completedCount;
      }
    }

    if (currentStageIndex >= 0 && currentStageIndex < markers.length) {
      markers[currentStageIndex] = { type: "current", icon: "spinning" };
    }

    return markers;
  };

  const markers = getTimelineMarkers();

  const getMarkerStyle = (marker) => {
    switch (marker.type) {
      case "completed":
        return "bg-green-500 border-green-600";
      case "current":
        return "bg-pink-500 border-pink-600";
      case "pending":
      default:
        return "bg-gray-400 border-gray-500";
    }
  };


  const currentIndex = markers.findIndex((marker) => marker.type === "current");

  return (
    <div className="hidden md:flex justify-center -mr-2">
      <div className="relative w-8">
        <div 
          className="absolute left-1/2 -translate-x-1/2 w-[2px] bg-gray-400" 
          style={{
            top: currentIndex === 0 ? "40px" : "10px",
            bottom: "0px"
          }}
        />

        {(() => {
          let completedCount = 0;
          markers.forEach(marker => {
            if (marker.type === "completed") {
              completedCount++;
            }
          });
          
          if (completedCount > 0) {
            const totalMarkers = markers.length;
            const heightPercent = (completedCount / totalMarkers) * 100;
            
            return (
              <div
                className="absolute left-1/2 -translate-x-1/2 w-[2px] bg-green-500"
            style={{
                  top: currentIndex === 0 ? "40px" : "10px",
                  height: `calc(${heightPercent}% * 1.03)`
            }}
          />
            );
          }
          return null;
        })()}

        <div className="flex flex-col items-center justify-between h-full py-0">
          {markers.map((marker, i) => (
            <div key={i}>
              {marker.icon === "spinning" ? (
                <div className="relative w-20 h-20 flex-shrink-0 flex items-center justify-center">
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
                    className="absolute top-1/2 w-12 h-12"
                    style={{
                      left: 'calc(50% + 4px)',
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
                <div
                  className={`relative w-5 h-5 rounded-full border-2 ${getMarkerStyle(
                    marker
                  )}`}
                >
                  {marker.icon === "check" && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <img 
                        src="/images/اشارة صح خلفية شفافة.gif"
                        alt="Check"
                        className="w-8 h-8"
                        style={{ 
                          objectFit: 'contain',
                          transform: 'translateY(15%)'
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Stages = () => {
  const [leftItems, setLeftItems] = useState([]);
  const [rightItems, setRightItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStage, setSelectedStage] = useState(null);
  const [stageTemplates, setStageTemplates] = useState([]);
  const [clientStages, setClientStages] = useState([]);
  const [lastUpdateTime, setLastUpdateTime] = useState(null);

  useEffect(() => {
    const token = sessionStorage.getItem('token');
    const userType = sessionStorage.getItem('userType');
    
    if (!token) {
      window.location.href = '/login';
      return;
    }
  }, []);

  useEffect(() => {

    const urlParams = new URLSearchParams(window.location.search);
    const clientIdFromUrl = urlParams.get('clientId');
    const clientIdFromStorage = sessionStorage.getItem('selectedClientId');
    const clientIdFromPath = window.location.pathname.split('/').pop();
    
    const clientId = clientIdFromUrl || clientIdFromStorage || clientIdFromPath;

    if (clientId) {
      setSelectedClientId(clientId);
    }
  }, []);

  const fetchStageTemplates = async () => {
    try {
      const response = await stagesAPI.getStageTemplates();
      if (response.data.success) {
        setStageTemplates(response.data.templates);
      }
    } catch (error) {
      setStageTemplates([]);
    }
  };

  const fetchClientStages = async (clientId, isAutoRefresh = false) => {
    try {
      const response = await stagesAPI.getClientStages(clientId);

      if (response.data) {
        const stages = response.data.stages || response.data;
        
        if (lastUpdateTime && Date.now() - lastUpdateTime < 2000) {
          setClientStages(prevStages => {
            const mergedStages = stages.map(serverStage => {
              const localStage = prevStages.find(s => s._id === serverStage._id);
              if (localStage && localStage._localUpdateTime) {
                return localStage;
              }
              return serverStage;
            });
            return mergedStages;
          });
        } else {
          setClientStages(stages);
          convertStagesToItems(stages);
        }
      }
    } catch (error) {
      setLeftItems([]);
      setRightItems([]);
    } finally {
      if (!isAutoRefresh) {
        setLoading(false);
      }
    }
  };

  const convertStagesToItems = (stages) => {

    if (!stages || !Array.isArray(stages) || stages.length === 0) {
      setLeftItems([]);
      setRightItems([]);
      return;
    }

    const sortedStages = stages.sort((a, b) => (a.order || 0) - (b.order || 0));

    const leftItems = [];
    const rightItems = [];

    sortedStages.forEach((stage, index) => {
      const template = stage.stageTemplateId || stage.stageTemplate || {};
      const baseItem = {
        label: template.nameAr || template.name || `مرحلة ${stage.order}`,
        isChecked:
          stage.stageStatus === 'under_review' ||
          stage.status === 'under_review' ||
          stage.stageStatus === 'completed' ||
          stage.status === 'completed',
        stageData: stage,
      };

      if (index % 2 === 0) {
        rightItems.push({ ...baseItem, variant: 'show' });
      } else {
        leftItems.push({ ...baseItem, variant: 'hide' });
      }
    });

    setLeftItems(leftItems);
    setRightItems(rightItems);
  };

  useEffect(() => {
    const loadData = async () => {
      await fetchStageTemplates();
      if (selectedClientId) {
        await fetchClientStages(selectedClientId);
      } else {
        setLeftItems([]);
        setRightItems([]);
        setLoading(false);
      }
    };
    
    loadData();
    
    const interval = setInterval(() => {
      if (selectedClientId && !modalOpen) { 
        fetchClientStages(selectedClientId, true); 
      }
    }, 10000);
    
    return () => clearInterval(interval);
  }, [selectedClientId, modalOpen]);


  const handleLeftCheckToggle = (index) => {
    setLeftItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, isChecked: !item.isChecked } : item))
    );
  };

  const handleRightCheckToggle = (index) => {
    setRightItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, isChecked: !item.isChecked } : item))
    );
  };

  const handleLeftToggle = async (index) => {
    const item = leftItems[index];
    if (!item.stageData) return;

    const newStatus = item.isChecked ? 'pending' : 'under_review';
    
    await updateStageStatus(item.stageData._id, newStatus);
    

    if (selectedClientId) {
      await fetchClientStages(selectedClientId, true);
    }
  };

  const handleRightToggle = async (index) => {
    const item = rightItems[index];
    if (!item.stageData) return;

    const newStatus = item.isChecked ? 'pending' : 'under_review';
    
    await updateStageStatus(item.stageData._id, newStatus);

    if (selectedClientId) {
      await fetchClientStages(selectedClientId, true);
    }
  };


  const updateStageStatus = async (stageId, status) => {
    try {
      await stagesAPI.updateStageStatus(stageId, status);
    } catch (error) {
    }
  };


  const updateStageDetails = async (stageId, formData) => {
    try {
      const updateTime = Date.now();
      setLastUpdateTime(updateTime);
      
  
      setClientStages(prevStages => 
        prevStages.map(stage => 
          stage._id === stageId 
            ? { 
                ...stage, 
                customDescription: formData.customDescription === "" ? null : formData.customDescription,
                notes: formData.notes || "",
                actions: formData.actions || stage.actions,
                details: { ...stage.details, ...formData.details },
                _localUpdateTime: updateTime
              }
            : stage
        )
      );
      

      const updatedStages = clientStages.map(stage => 
        stage._id === stageId 
          ? { 
              ...stage, 
              customDescription: formData.customDescription === "" ? null : formData.customDescription,
              notes: formData.notes || "",
              actions: formData.actions || stage.actions,
              details: { ...stage.details, ...formData.details },
              _localUpdateTime: updateTime
            }
          : stage
      );
      convertStagesToItems(updatedStages);
      

      const detailsPayload = {
        ...formData.details,
        notes: formData.notes || "",
        actions: {
          asylumSeekerActions: formData.actions?.asylumSeekerActions || "",
          lawyerActions: formData.actions?.lawyerActions || ""
        },
        customDescription: formData.customDescription
      };

      
      const response = await stagesAPI.updateStageDetails(stageId, detailsPayload);

 
      setTimeout(() => {
        setLastUpdateTime(null);
        if (selectedClientId) {
          fetchClientStages(selectedClientId, true);
        }
      }, 1000);

    } catch (error) {
  
      setLastUpdateTime(null);
      if (selectedClientId) {
        fetchClientStages(selectedClientId, true);
      }
      throw error;
    }
  };

  const handleDetailsClick = (stageData) => {
    const stageOrder = stageData?.order || 0;
    if (stageOrder >= 44 && stageOrder <= 60) {
      return;
    }
    
    setSelectedStage(stageData);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedStage(null);
  };

  const handleModalSave = async (stageId, formData) => {
    await updateStageDetails(stageId, formData);
  };

  const getCanCheckItems = (items) => {
    return items.map(item => item.isChecked !== false);
  };

  const leftCanCheckItems = getCanCheckItems(leftItems);
  const rightCanCheckItems = getCanCheckItems(rightItems);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="loader-wrapper mx-auto mb-4">
            <div className="outer-circle"></div>
            <div className="inner-circle"></div>
          </div>
          <p>جاري تحميل المراحل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white px-4 md:px-8 py-8" dir="rtl">
      <button
        onClick={() => window.history.back()}
        className="fixed top-4 right-4 z-50 px-3 py-1 bg-[#21385b] text-white rounded"
      >
        رجوع
      </button>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-center mb-6">صفحة المراحل</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
          <Timeline leftItems={leftItems} rightItems={rightItems} />
          <div className="-ml-4">
            <Column
              items={rightItems}
              onStatusToggleItem={handleRightToggle}
              onCheckToggleItem={handleRightCheckToggle}
              canCheckItems={rightCanCheckItems}
              onDetailsClick={handleDetailsClick}
            />
          </div>
          <Column
            items={leftItems}
            onStatusToggleItem={handleLeftToggle}
            onCheckToggleItem={handleLeftCheckToggle}
            canCheckItems={leftCanCheckItems}
            onDetailsClick={handleDetailsClick}
          />
        </div>
      </div>

      <StageDetailsModal
        isOpen={modalOpen}
        onClose={handleModalClose}
        stageData={selectedStage}
        onSave={handleModalSave}
      />
    </div>
  );
};

export default Stages;

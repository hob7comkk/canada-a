import React, { useEffect, useRef, useState } from "react";
import { adminAPI, familyAPI } from "../../services/api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

const LabeledInput = ({ label, type = "text" }) => (
  <div className="flex items-center gap-3">
    <label className="w-40 text-right">{label}</label>
    <input
      type={type}
      placeholder=""
      className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
    />
  </div>
);

const AddClient = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState("");
  const [decision, setDecision] = useState("");
  const [showDecision, setShowDecision] = useState(false);
  const [showClientStatementBox, setShowClientStatementBox] = useState(false);

  const [basicInfo, setBasicInfo] = useState({
    licenseNumber: "",
    fileName: "",
    fullName: "",
    dateOfBirth: "",
    nationality: "",
    nationalIdOrPassport: "",
    residence: "",
    maritalStatus: "",
    familyOrder: "",
    educationLevel: "",
    fieldOfStudy: "",
    currentJob: "",
    previousJob: "",
    healthStatus: "",
    religionSect: "",
    roleInFile: "",
    clientStatement: "",
    notes: "",
    trackingNumber: "",
    fileCategory: "",
    fileType: "",
    registrationDate: "",
    openDate: "",
    embassy: "",
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showFamilySection, setShowFamilySection] = useState(false);
  const [createdClientId, setCreatedClientId] = useState(null);

  const [familyMembers, setFamilyMembers] = useState([]);
  const [nextMemberId, setNextMemberId] = useState(1);
  const [editingClientId, setEditingClientId] = useState(null);
  const [isEditingClient, setIsEditingClient] = useState(false);
  const clientStatementRef = useRef(null);
  const familyListEndRef = useRef(null);

  useEffect(() => {
    if (showFamilySection && familyListEndRef.current) {
      familyListEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [familyMembers.length, showFamilySection]);

  const createNewFamilyMember = () => ({
    id: `temp_${nextMemberId}`,
    fullName: "",
    dateOfBirth: "",
    nationality: "",
    nationalIdOrPassport: "",
    residence: "",
    maritalStatus: "",
    educationLevel: "",
    familyOrder: "",
    fieldOfStudy: "",
    currentJob: "",
    previousJob: "",
    healthStatus: "",
    religionSect: "",
    roleInFile: "",
    photoFile: null,
      photoPreview: null,
    savedToDatabase: false,
    databaseId: null
  });

  const addFamilyMember = () => {
    const newMember = createNewFamilyMember();
    setFamilyMembers(prev => [...prev, newMember]);
    setNextMemberId(prev => prev + 1);
  };

  const updateFamilyMember = (memberId, field, value) => {
    setFamilyMembers(prev => 
      prev.map(member => 
        member.id === memberId 
          ? { ...member, [field]: value }
          : member
      )
    );
  };

  const handleChange = (key) => (e) => {
    setBasicInfo((p) => ({ ...p, [key]: e.target.value }));
  };

  const handleFamilyPhotoUpload = async (memberId, file) => {
    if (!file) {
      updateFamilyMember(memberId, 'photoFile', null);
      updateFamilyMember(memberId, 'photoPreview', null);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => updateFamilyMember(memberId, 'photoPreview', reader.result);
    reader.readAsDataURL(file);

    updateFamilyMember(memberId, 'photoFile', file);
  };

  const removeFamilyMember = (memberId) => {
    setFamilyMembers(prev => {
      const memberToRemove = prev.find(m => m.id === memberId);
      if (memberToRemove?.photoPreview) {
        URL.revokeObjectURL(memberToRemove.photoPreview);
      }
      return prev.filter(member => member.id !== memberId);
    });
  };

  const saveFamilyMember = async (memberId) => {
    const member = familyMembers.find(m => m.id === memberId);
    if (!member || !createdClientId) {
      toast.error("يجب حفظ بيانات العميل أولاً قبل إضافة أفراد الأسرة");
      return;
    }


    try {
      let savedId = member.databaseId;
      
      if (!member.savedToDatabase) {
const created = await familyAPI.create({
          clientId: createdClientId,
          fullName: member.fullName || "",
          dateOfBirth: member.dateOfBirth || "",
          nationalIdOrPassport: member.nationalIdOrPassport || "",
          nationality: member.nationality || "",
          residence: member.residence || "",
          maritalStatus: member.maritalStatus || "",
          familyOrder: member.familyOrder || "",
          educationLevel: member.educationLevel || "",
          fieldOfStudy: member.fieldOfStudy || "",
          currentJob: member.currentJob || "",
          previousJob: member.previousJob || "",
          healthStatus: member.healthStatus || "",
          religionSect: member.religionSect || "",
          roleInFile: member.roleInFile || "",
        });

        savedId = created.data._id;
        updateFamilyMember(memberId, 'savedToDatabase', true);
        updateFamilyMember(memberId, 'databaseId', savedId);
      } else {

        await familyAPI.update(savedId, {
          fullName: member.fullName || "",
          dateOfBirth: member.dateOfBirth || "",
          nationalIdOrPassport: member.nationalIdOrPassport || "",
          nationality: member.nationality || "",
          residence: member.residence || "",
          maritalStatus: member.maritalStatus || "",
          familyOrder: member.familyOrder || "",
          educationLevel: member.educationLevel || "",
          fieldOfStudy: member.fieldOfStudy || "",
          currentJob: member.currentJob || "",
          previousJob: member.previousJob || "",
          healthStatus: member.healthStatus || "",
          religionSect: member.religionSect || "",
          roleInFile: member.roleInFile || "",
        });
      }
      
      if (member.photoFile && savedId) {
        try {

          const formData = new FormData();
          formData.append('photo', member.photoFile);
          
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 30000); 
          
          const res = await fetch(
            `${
              import.meta.env.VITE_API_URL || "http://localhost:5000/api"
            }/family-members/${savedId}`,
            {
              method: "PUT",
              headers: {
                Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
              },
              body: formData,
              signal: controller.signal,
            }
          );
          
          clearTimeout(timeoutId);
          
          if (!res.ok) {
            const errorText = await res.text();

            toast.error("تم حفظ البيانات ولكن فشل في رفع صورة فرد الأسرة");
          } else {

          }
        } catch (error) {

          if (error.name === 'AbortError') {
            toast.error("انتهت مهلة رفع الصورة. تم حفظ البيانات بدون الصورة");
          } else {
            toast.error("تم حفظ البيانات ولكن فشل في رفع صورة فرد الأسرة");
          }
        }
      }
      
      toast.success(`تم حفظ بيانات ${member.fullName || 'فرد الأسرة'} بنجاح`);
    } catch (e) {

      const errorMessage = e?.response?.data?.message || e?.message || "حدث خطأ أثناء حفظ بيانات فرد الأسرة";
      toast.error(`فشل في حفظ بيانات فرد الأسرة: ${errorMessage}`);
    }
  };

  // Update client data
  const handleUpdateClient = async () => {
    if (!createdClientId) {
      toast.error("لا يوجد عميل لتعديله - يجب حفظ بيانات العميل أولاً");
      return;
    }

    try {
      setSaving(true);
      
      await adminAPI.updateClient(createdClientId, {
        licenseNumber: basicInfo.licenseNumber || "",
        fileName: basicInfo.fileName || "",
        embassy: basicInfo.embassy || "",
        fullName: basicInfo.fullName || "",
        dateOfBirth: basicInfo.dateOfBirth || "",
        nationality: basicInfo.nationality || "",
        nationalIdOrPassport: basicInfo.nationalIdOrPassport || "",
        residence: basicInfo.residence || "",
        maritalStatus: basicInfo.maritalStatus || "",
        familyOrder: basicInfo.familyOrder || "",
        educationLevel: basicInfo.educationLevel || "",
        fieldOfStudy: basicInfo.fieldOfStudy || "",
        currentJob: basicInfo.currentJob || "",
        previousJob: basicInfo.previousJob || "",
        healthStatus: basicInfo.healthStatus || "",
        religionSect: basicInfo.religionSect || "",
        roleInFile: basicInfo.roleInFile || "",
        clientStatement: basicInfo.clientStatement || "",
        notes: basicInfo.notes || "",
        trackingNumber: basicInfo.trackingNumber || "",
        fileCategory: basicInfo.fileCategory || "",
        fileType: basicInfo.fileType || "",
        registrationDate: basicInfo.registrationDate || null,
        openDate: basicInfo.openDate || null,
        status:
          status === "Completed"
            ? "completed"
            : status === "Suspended"
            ? "suspended"
            : status === "Under review"
            ? "under_review"
            : status === "Rejected"
            ? "rejected"
            : undefined,
        ...(decision && { result: decision }),
      });

      if (photoFile) {
        setUploading(true);
        try {
          const formData = new FormData();
          formData.append('photo', photoFile);
          
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
          
          const res = await fetch(
            `${
              import.meta.env.VITE_API_URL || "http://localhost:5000/api"
            }/clients/${createdClientId}`,
            {
              method: "PUT",
              headers: {
                Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
              },
              body: formData,
              signal: controller.signal,
            }
          );
          
          clearTimeout(timeoutId);
          
          if (res.ok) {
            const updatedClient = await res.json();
            if (updatedClient?.photo) {
              setPhotoPreview(updatedClient.photo);
            }
          } else {

            toast.error("فشل في رفع صورة العميل");
          }
        } catch (error) {

          if (error.name === 'AbortError') {
            toast.error("انتهت مهلة رفع الصورة. تم حفظ البيانات بدون الصورة");
          } else {
            toast.error("حدث خطأ أثناء رفع صورة العميل");
          }
        }
      }

      toast.success("تم تعديل بيانات العميل بنجاح");
      setIsEditingClient(false);
    } catch (e) {

      const errorMessage = e?.response?.data?.message || e?.message || "حدث خطأ غير متوقع";
      toast.error(`فشل في تعديل بيانات العميل: ${errorMessage}`);
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreview(null);
      return;
    }
    const url = URL.createObjectURL(photoFile);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);

  useEffect(() => {
    if (showFamilySection && familyMembers.length === 0) {
      addFamilyMember();
    }
  }, [showFamilySection]);

  const handleSaveClient = async () => {
    try {
      setSaving(true);
      const toastId = toast.loading(" ⏳ جاري حفظ بيانات العميل...", {
        duration: Infinity
      });
      const created = await adminAPI.createClient({
        licenseNumber: basicInfo.licenseNumber || "",
        fileName: basicInfo.fileName || "",
        embassy: basicInfo.embassy || "",
        fullName: basicInfo.fullName || "",
        dateOfBirth: basicInfo.dateOfBirth || "",
        nationality: basicInfo.nationality || "",
        nationalIdOrPassport: basicInfo.nationalIdOrPassport || "",
        residence: basicInfo.residence || "",
        maritalStatus: basicInfo.maritalStatus || "",
        familyOrder: basicInfo.familyOrder || "",
        educationLevel: basicInfo.educationLevel || "",
        fieldOfStudy: basicInfo.fieldOfStudy || "",
        currentJob: basicInfo.currentJob || "",
        previousJob: basicInfo.previousJob || "",
        healthStatus: basicInfo.healthStatus || "",
        religionSect: basicInfo.religionSect || "",
        roleInFile: basicInfo.roleInFile || "",
        clientStatement: basicInfo.clientStatement || "",
        notes: basicInfo.notes || "",
        trackingNumber: basicInfo.trackingNumber || "",
        fileCategory: basicInfo.fileCategory || "",
        fileType: basicInfo.fileType || "",
        registrationDate: basicInfo.registrationDate || null,
        openDate: basicInfo.openDate || null,
        status:
          status === "Completed"
            ? "completed"
            : status === "Suspended"
            ? "suspended"
            : status === "Under review"
            ? "under_review"
            : status === "Rejected"
            ? "rejected"
            : undefined,
        ...(decision && { result: decision }),
      });

      const clientId = created.data._id;
      setCreatedClientId(clientId);

      if (photoFile) {
        setUploading(true);
        try {

          const formData = new FormData();
          formData.append('photo', photoFile);
          
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
          
          const res = await fetch(
            `${
              import.meta.env.VITE_API_URL || "http://localhost:5000/api"
            }/clients/${clientId}`,
            {
              method: "PUT",
              headers: {
                Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
              },
              body: formData,
              signal: controller.signal,
            }
          );
          
          clearTimeout(timeoutId);

          if (res.ok) {
            const updatedClient = await res.json();

            if (updatedClient?.photo) {
              setPhotoPreview(updatedClient.photo);

            }
          } else {
            const errorText = await res.text();

            toast.error("فشل في رفع صورة العميل");
          }
        } catch (error) {

          if (error.name === 'AbortError') {
            toast.error("انتهت مهلة رفع الصورة. تم حفظ البيانات بدون الصورة");
          } else {
            toast.error("حدث خطأ أثناء رفع صورة العميل");
          }
        } finally {
          setUploading(false);
        }
      }

      toast.dismiss(toastId);
      toast.success("تم حفظ العميل بنجاح!");
    } catch (e) {

      toast.dismiss(toastId);
      const errorMessage = e?.response?.data?.message || e?.message || "حدث خطأ غير متوقع";
      toast.error(`فشل في حفظ بيانات العميل: ${errorMessage}`);
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  const statusTextColor =
    status === "Completed"
      ? "text-green-700"
      : status === "Suspended"
      ? "text-orange-700"
      : status === "Under review"
      ? "text-blue-700"
      : status === "Rejected"
      ? "text-red-700"
      : "text-gray-700";

  const decisionTextColor =
    decision === "approved"
      ? "text-green-700 border-green-300"
      : decision === "rejected"
      ? "text-red-700 border-red-300"
      : "text-gray-700 border-gray-300";

  return (
    <div className="min-h-screen bg-white px-4 md:px-8 py-8" dir="rtl">
      <h1
        className="text-2xl font-bold mt-6 pr-40 text-right"
        style={{ color: "#1a365d" }}
      >
        إضافة عميل
      </h1>
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-end px-40">
          <div className="flex flex-col items-center gap-2">
            <div className="w-32 h-40 border-2 border-gray-900 flex items-center justify-center overflow-hidden" style={{ backgroundColor: 'transparent' }}>
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="preview"
                  className="w-28 h-36 object-cover"
                  style={{ backgroundColor: 'transparent' }}
                />
              ) : (
                <div className="w-28 h-36" style={{ backgroundColor: 'transparent' }} />
              )}
            </div>
            <label className="px-3 py-1 bg-[#1a365d] text-white rounded text-sm cursor-pointer">
              تحميل صورة العميل
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  
                  const reader = new FileReader();
                  reader.onloadend = () => setPhotoPreview(reader.result);
                  reader.readAsDataURL(file);
                  
                  setPhotoFile(file);
                }}
              />
            </label>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="space-y-4">
            <h1 className="text-l font-bold">معلومات مقدم الطلب الأساسي</h1>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">رقم الترخيص</label>
              <input
                type="text"
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.licenseNumber}
                onChange={handleChange("licenseNumber")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">الملف مسجل باسم</label>
              <input
                type="text"
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.fileName}
                onChange={handleChange("fileName")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">البعثة الدبلوماسية في</label>
              <input
                type="text"
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.embassy}
                onChange={handleChange("embassy")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">الجنسية</label>
              <input
                type="text"
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.nationality}
                onChange={handleChange("nationality")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">رقم الملف</label>
              <input
                type="text"
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.trackingNumber}
                onChange={handleChange("trackingNumber")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">فئة الملف</label>
              <input
                type="text"
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.fileCategory}
                onChange={handleChange("fileCategory")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">نوع الملف</label>
              <input
                type="text"
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.fileType}
                onChange={handleChange("fileType")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">تاريخ تسجيل القضية</label>
              <input
                type="text"
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.registrationDate}
                onChange={handleChange("registrationDate")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">تاريخ فتح الملف</label>
              <input
                type="text"
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.openDate}
                onChange={handleChange("openDate")}
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <label className="w-40 text-right">حالة الملف</label>
                <select
                  className={`w-64 h-10 border-2 rounded bg-white text-right pr-3 ${statusTextColor} ${
                    status === "Completed"
                      ? "border-green-300"
                      : status === "Suspended"
                      ? "border-orange-300"
                      : status === "Under review"
                      ? "border-blue-300"
                      : status === "Rejected"
                      ? "border-red-300"
                      : "border-blue-200"
                  }`}
                  defaultValue=""
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value=""></option>
                  <option value="Completed" style={{ color: "#15803d" }}>
                    Completed = مكتمل
                  </option>
                  <option value="Suspended" style={{ color: "#b45309" }}>
                    Suspended = معلق
                  </option>
                  <option value="Under review" style={{ color: "#1d4ed8" }}>
                    Under review = جاري المراجعة
                  </option>
                  <option value="rejected" style={{ color: "#b91c1c" }}>
                    Rejected = تم الرفض
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-8">
          <button
            className="px-10 py-2 text-white rounded"
            style={{ backgroundColor: "#1a365d" }}
            onClick={() => setShowDecision((v) => !v)}
          >
            {showDecision ? "إخفاء" : "إظهار"}
          </button>
        </div>
        {showDecision && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <label className="w-40 text-right">تاريخ القرار النهائي</label>
                <input
                  className="w-56 border-2 border-gray-400 rounded px-3 py-2 text-center"
                  placeholder=""
                />
              </div>
              <div className="flex items-center gap-3">
                <label className="w-40 text-right">نتيجة</label>
                <select
                  className={`w-56 h-10 border-2 rounded bg-white text-center ${decisionTextColor}`}
                  defaultValue=""
                  onChange={(e) => setDecision(e.target.value)}
                >
                  <option value=""></option>
                  <option value="Approved" style={{ color: "#15803d" }}>
                    تمت الموافقة
                  </option>
                  <option value="Rejected" style={{ color: "#b91c1c" }}>
                    تم الرفض
                  </option>
                </select>
              </div>
              <label className="w-24 text-right">ملاحظات</label>
              <textarea
                className="w-full border-2 border-gray-400 rounded p-4 text-sm text-gray-700 min-h-[100px]"
                placeholder=""
              />
            </div>
            <div />
          </div>
        )}

        <h2
          className="mt-10 mb-4 text-xl font-bold"
          style={{ color: "#1a365d" }}
        >
          تفاصيل إضافية
        </h2>

        <div className="border-2 border-gray-400 rounded bg-white p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">الاسم الكامل</label>
              <input
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.fullName}
                onChange={handleChange("fullName")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">تاريخ الميلاد</label>
              <input
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.dateOfBirth}
                onChange={handleChange("dateOfBirth")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">الجنسية</label>
              <input
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.nationality}
                onChange={handleChange("nationality")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">الرقم الوطني/جواز السفر</label>
              <input
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.nationalIdOrPassport}
                onChange={handleChange("nationalIdOrPassport")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">مكان الاقامة</label>
              <input
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.residence}
                onChange={handleChange("residence")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">الحالة الاجتماعية</label>
              <input
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.maritalStatus}
                onChange={handleChange("maritalStatus")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">مستوى التعليم</label>
              <input
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.educationLevel}
                onChange={handleChange("educationLevel")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">الترتيب داخل العائلة</label>
              <input
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.familyOrder}
                onChange={handleChange("familyOrder")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">مجال الدراسة</label>
              <input
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.fieldOfStudy}
                onChange={handleChange("fieldOfStudy")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">العمل الحالي</label>
              <input
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.currentJob}
                onChange={handleChange("currentJob")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">مكان العمل السابق</label>
              <input
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.previousJob}
                onChange={handleChange("previousJob")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">الحالة الصحية</label>
              <input
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.healthStatus}
                onChange={handleChange("healthStatus")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">الديّن والطائفة</label>
              <input
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.religionSect}
                onChange={handleChange("religionSect")}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 text-right">الصفة في الملف</label>
              <input
                className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                value={basicInfo.roleInFile}
                onChange={handleChange("roleInFile")}
              />
            </div>
          </div>
        </div>


        <div className="mt-6 flex items-start justify-between">
          <div className="flex flex-col items-start gap-2 flex-1 w-full">
            <button
              className="px-8 py-2 text-white rounded"
              style={{ backgroundColor: "#1a365d" }}
              onClick={() => {
                setShowClientStatementBox((prev) => {
                  const next = !prev;
                  if (!prev) {
                    setTimeout(() => {
                      if (clientStatementRef.current) {
                        clientStatementRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }
                    }, 0);
                  }
                  return next;
                });
              }}
            >
              أقوال العميل
            </button>
            {showClientStatementBox && (
              <div className="w-full flex justify-center" ref={clientStatementRef}>
                <div className="w-full">
                  <textarea
                    className="w-full border-2 border-gray-400 rounded p-4 text-sm text-gray-700 min-h-[140px]"
                    value={basicInfo.clientStatement}
                    onChange={(e) => setBasicInfo((p) => ({ ...p, clientStatement: e.target.value }))}
                    placeholder=""
                  />
                </div>
              </div>
            )}
            {(!showFamilySection || familyMembers.length === 0) && (
              <div className="flex justify-start mt-4">
                <button
                  className="px-8 py-2 bg-[#1a365d] text-white rounded hover:bg-[#2a475d] transition-colors"
                  onClick={() => {
                    setShowFamilySection(true);
                    addFamilyMember();
                    requestAnimationFrame(() => {
                      if (familyListEndRef.current) {
                        familyListEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    });
                    setTimeout(() => {
                      if (familyListEndRef.current) {
                        familyListEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }, 100);
                  }}
                >
                  إضافة أفراد الأسرة
                </button>
              </div>
            )}
          </div>
          <div className="flex gap-3">
            <button
              className="px-8 py-2 bg-green-600 text-white rounded disabled:opacity-60"
              onClick={isEditingClient ? handleUpdateClient : handleSaveClient}
              disabled={saving || uploading}
            >
              {saving || uploading ? "جارٍ الحفظ..." : (isEditingClient ? "حفظ التعديل" : "حفظ")}
            </button>
          </div>
        </div>

        {showFamilySection && (
          <div className="mt-8 space-y-6">
            {familyMembers.map((member) => (
              <React.Fragment key={member.id}>
                <div className="border-2 border-gray-400 rounded bg-white p-5 relative">

                <div className="flex justify-center mb-6">
                  <div className="text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-32 h-40 border-2 border-gray-900 flex items-center justify-center overflow-hidden" style={{ backgroundColor: 'transparent' }}>
                        {member.photoPreview ? (
                          <img
                            src={member.photoPreview}
                            alt="preview"
                            className="w-28 h-36 object-cover"
                  style={{ backgroundColor: 'transparent' }}
                          />
                        ) : (
                          <div className="w-28 h-36" style={{ backgroundColor: 'transparent' }} />
                        )}
                      </div>
                      <label className="px-3 py-1 bg-[#1a365d] text-white rounded text-sm cursor-pointer">
                        تحميل صورة
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFamilyPhotoUpload(member.id, e.target.files?.[0] || null)}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                  <div className="flex items-center gap-3">
                    <label className="w-40 text-right">الاسم الكامل</label>
                    <input
                      className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                      value={member.fullName}
                      onChange={(e) => updateFamilyMember(member.id, 'fullName', e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="w-40 text-right">تاريخ الميلاد</label>
                    <input
                      className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                      value={member.dateOfBirth}
                      onChange={(e) => updateFamilyMember(member.id, 'dateOfBirth', e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="w-40 text-right">الجنسية</label>
                    <input
                      className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                      value={member.nationality}
                      onChange={(e) => updateFamilyMember(member.id, 'nationality', e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="w-40 text-right">الرقم الوطني/جواز</label>
                    <input
                      className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                      value={member.nationalIdOrPassport}
                      onChange={(e) => updateFamilyMember(member.id, 'nationalIdOrPassport', e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="w-40 text-right">مكان الاقامة</label>
                    <input
                      className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                      value={member.residence}
                      onChange={(e) => updateFamilyMember(member.id, 'residence', e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="w-40 text-right">الحالة الاجتماعية</label>
                    <input
                      className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                      value={member.maritalStatus}
                      onChange={(e) => updateFamilyMember(member.id, 'maritalStatus', e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="w-40 text-right">مستوى التعليم</label>
                    <input
                      className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                      value={member.educationLevel}
                      onChange={(e) => updateFamilyMember(member.id, 'educationLevel', e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="w-40 text-right">الترتيب داخل العائلة</label>
                    <input
                      className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                      value={member.familyOrder}
                      onChange={(e) => updateFamilyMember(member.id, 'familyOrder', e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="w-40 text-right">مجال الدراسة</label>
                    <input
                      className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                      value={member.fieldOfStudy}
                      onChange={(e) => updateFamilyMember(member.id, 'fieldOfStudy', e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="w-40 text-right">العمل الحالي</label>
                    <input
                      className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                      value={member.currentJob}
                      onChange={(e) => updateFamilyMember(member.id, 'currentJob', e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="w-40 text-right">مكان العمل السابق</label>
                    <input
                      className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                      value={member.previousJob}
                      onChange={(e) => updateFamilyMember(member.id, 'previousJob', e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="w-40 text-right">الحالة الصحية</label>
                    <input
                      className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                      value={member.healthStatus}
                      onChange={(e) => updateFamilyMember(member.id, 'healthStatus', e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="w-40 text-right">الديّن والطائفة</label>
                    <input
                      className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                      value={member.religionSect}
                      onChange={(e) => updateFamilyMember(member.id, 'religionSect', e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="w-40 text-right">الصفة في الملف</label>
                    <input
                      className="flex-1 border-2 border-gray-400 rounded px-3 py-2 text-right bg-white"
                      value={member.roleInFile}
                      onChange={(e) => updateFamilyMember(member.id, 'roleInFile', e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div className="mt-2 mb-6 flex gap-2 justify-end">
                <button
                  className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                  onClick={() => saveFamilyMember(member.id)}
                >
                  حفظ
                </button>
                <button
                  className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                  onClick={() => removeFamilyMember(member.id)}
                >
                  حذف
                </button>
              </div>
              </React.Fragment>
            ))}
            <div ref={familyListEndRef} />
            <div className="flex justify-start mt-6">
              <button
                className="px-8 py-2 bg-[#1a365d] text-white rounded hover:bg-[#2a475d] transition-colors"
                onClick={() => {
                  addFamilyMember();
                  requestAnimationFrame(() => {
                    if (familyListEndRef.current) {
                      familyListEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  });
                  setTimeout(() => {
                    if (familyListEndRef.current) {
                      familyListEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }, 100);
                }}
              >
                إضافة أفراد الأسرة
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddClient;

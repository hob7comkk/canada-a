import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { adminAPI, familyAPI } from "../../services/api";
import { toast } from "react-hot-toast";

const Detailes = () => {
  const { clientId } = useParams();
  const navigate = useNavigate();
  
  const [client, setClient] = useState(null);
  const [family, setFamily] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingClient, setEditingClient] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [clientData, setClientData] = useState({});
  const [memberData, setMemberData] = useState({});
  const [photoFile, setPhotoFile] = useState(null);
  const [memberPhotoFile, setMemberPhotoFile] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  

  const [newFamilyMembers, setNewFamilyMembers] = useState([]);
  const [nextMemberId, setNextMemberId] = useState(1);
  const [showAddFamilySection, setShowAddFamilySection] = useState(false);

  useEffect(() => {
    loadData();
  }, [clientId]);

  const loadData = async () => {
    try {
      setLoading(true);

      const [clientRes, familyRes] = await Promise.all([
        adminAPI.getClient(clientId),
        familyAPI.listByClient(clientId)
      ]);

      setClient(clientRes.data);
      setFamily(Array.isArray(familyRes.data) ? familyRes.data : []);
    } catch (error) {

      toast.error("فشل في تحميل البيانات");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClient = () => {
    
    const cleanedData = { ...client };
    delete cleanedData._id;
    delete cleanedData.__v;
    delete cleanedData.createdAt;
    delete cleanedData.updatedAt;

    setClientData(cleanedData);
    setEditingClient(true);
  };

  const handleSaveClient = async () => {
    try {

   
      const cleanedData = { ...clientData };
      
  
      const allowedEmptyFields = ['notes', 'clientStatement', 'finalDecisionDate'];
      Object.keys(cleanedData).forEach(key => {
        if (cleanedData[key] === '' && !allowedEmptyFields.includes(key)) {
          delete cleanedData[key]; 
        }
      });
      
      if (cleanedData.result && !['Approved', 'Rejected'].includes(cleanedData.result)) {
        delete cleanedData.result;
      }
      
      if (cleanedData.documents) {

        try {
          if (typeof cleanedData.documents === 'string') {

            cleanedData.documents = JSON.parse(cleanedData.documents);

          }
          if (!Array.isArray(cleanedData.documents)) {

            cleanedData.documents = [cleanedData.documents];
          }

        } catch (error) {

          delete cleanedData.documents;
        }
      }

      if (photoFile) {
        const formData = new FormData();
        Object.keys(cleanedData).forEach(key => {
          if (cleanedData[key] !== null && cleanedData[key] !== undefined) {
            if (Array.isArray(cleanedData[key]) || (typeof cleanedData[key] === 'object' && cleanedData[key] !== null)) {
              formData.append(key, JSON.stringify(cleanedData[key]));
            } else {
              formData.append(key, cleanedData[key]);
            }
          }
        });
        formData.append('photo', photoFile);
        
        const result = await adminAPI.updateClient(clientId, formData);

      } else {
        const result = await adminAPI.updateClient(clientId, cleanedData);
      }
      
      toast.success("تم تحديث بيانات العميل بنجاح");
      setEditingClient(false);
      setPhotoFile(null);
      setValidationErrors({});
      loadData();
    } catch (error) {

      const errorMessage = error?.response?.data?.message || error?.message || "حدث خطأ غير متوقع";
      toast.error(`فشل في تحديث بيانات العميل: ${errorMessage}`);
    }
  };

  const handleEditMember = (member) => {
    setMemberData(member);
    setEditingMemberId(member._id);
  };

  const handleSaveMember = async (memberId) => {
    try {

      const cleanedData = { ...memberData };
      
      Object.keys(cleanedData).forEach(key => {
        if (cleanedData[key] === '') {
          delete cleanedData[key]; 
        }
      });

      if (memberPhotoFile) {
        const formData = new FormData();
        Object.keys(cleanedData).forEach(key => {
          if (cleanedData[key] !== null && cleanedData[key] !== undefined) {
            formData.append(key, cleanedData[key]);
          }
        });
        formData.append('photo', memberPhotoFile);

        for (let [key, value] of formData.entries()) {

        }
        
        const result = await familyAPI.update(memberId, formData);

      } else {

        const result = await familyAPI.update(memberId, cleanedData);

      }
      
      toast.success("تم تحديث بيانات عضو الأسرة بنجاح");
      setEditingMemberId(null);
      setMemberPhotoFile(null);
      loadData();
    } catch (error) {

      const errorMessage = error?.response?.data?.message || error?.message || "حدث خطأ غير متوقع";
      toast.error(`فشل في تحديث بيانات عضو الأسرة: ${errorMessage}`);
    }
  };

  const handleDeleteMember = async (memberId, memberName) => {
    const confirmMessage = `هل أنت متأكد من حذف "${memberName || 'عضو الأسرة'}"؟\n\nسيتم حذف جميع البيانات والصور والمستندات المرتبطة بهذا العضو.\n\nلا يمكن التراجع عن هذا الإجراء.`;
    
    if (!window.confirm(confirmMessage)) {
      return;
    }

    try {
      await familyAPI.delete(memberId);
      toast.success(`تم حذف ${memberName || 'عضو الأسرة'} بنجاح`);
      loadData(); 
    } catch (error) {
      const errorMessage = error?.response?.data?.message || error?.message || "حدث خطأ أثناء حذف عضو الأسرة";
      toast.error(errorMessage);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setPhotoFile(file);
  };

  const handleMemberPhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setMemberPhotoFile(file);
  };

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
  });

  const addNewFamilyMember = () => {
    const newMember = createNewFamilyMember();
    setNewFamilyMembers(prev => [...prev, newMember]);
    setNextMemberId(prev => prev + 1);
    setShowAddFamilySection(true);
  };

  const updateNewFamilyMember = (memberId, field, value) => {
    setNewFamilyMembers(prev => 
      prev.map(member => 
        member.id === memberId ? { ...member, [field]: value } : member
      )
    );
  };

  const removeNewFamilyMember = (memberId) => {
    setNewFamilyMembers(prev => prev.filter(member => member.id !== memberId));
    if (newFamilyMembers.length === 1) {
      setShowAddFamilySection(false);
    }
  };

  const handleNewFamilyPhotoUpload = (memberId, file) => {
    if (!file) return;
    
    const previewUrl = URL.createObjectURL(file);
    updateNewFamilyMember(memberId, 'photoFile', file);
    updateNewFamilyMember(memberId, 'photoPreview', previewUrl);
  };

  const saveNewFamilyMember = async (memberId) => {
    const member = newFamilyMembers.find(m => m.id === memberId);
    if (!member) return;

    try {
    
      const created = await familyAPI.create({
        clientId: clientId,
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

      const savedId = created.data._id;

      if (member.photoFile && savedId) {
        try {
          const formData = new FormData();
          formData.append('photo', member.photoFile);
          
          await familyAPI.update(savedId, formData);
        } catch (error) {
          toast.error("تم حفظ البيانات ولكن فشل في رفع الصورة");
        }
      }

      toast.success(`تم حفظ بيانات ${member.fullName || 'فرد الأسرة'} بنجاح`);
      
     
      removeNewFamilyMember(memberId);
      loadData();
      
    } catch (error) {
      const errorMessage = error?.response?.data?.message || error?.message || "حدث خطأ أثناء حفظ بيانات فرد الأسرة";
      toast.error(errorMessage);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="w-20"></div>
          <h1 className="text-2xl font-bold">تفاصيل العميل</h1>
          <button
            onClick={() => navigate("/admin/dashboard")}
            className="px-4 py-2 bg-[#21385b] text-white rounded hover:bg-[#1a2d4a]"
          >
            رجوع
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-20"></div>
            <h2 className="text-xl font-semibold">بيانات العميل</h2>
            {!editingClient ? (
              <button
                onClick={handleEditClient}
                className="px-4 py-2 border border-gray-400 rounded text-sm hover:bg-gray-50"
              >
                تعديل
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleSaveClient}
                  className="px-4 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                >
                  حفظ
                </button>
                <button
                  onClick={() => {
                    setEditingClient(false);
                    setValidationErrors({});
                  }}
                  className="px-4 py-2 border border-gray-400 rounded text-sm hover:bg-gray-50"
                >
                  إلغاء
                </button>
              </div>
            )}
          </div>

       
          <div className="mb-6 flex justify-center">
            {editingClient ? (
              <div className="text-center">
                <label className="cursor-pointer">
                  <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center hover:border-gray-400">
                    {photoFile ? (
                      <img src={URL.createObjectURL(photoFile)} alt="Preview" className="w-full h-full object-cover rounded-lg" style={{ backgroundColor: 'transparent' }} />
                    ) : client?.photo ? (
                      <img src={client.photo} alt="Client" className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <span className="text-gray-400">تحميل صورة</span>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoChange}
                  />
                </label>
              </div>
            ) : client?.photo ? (
              <img src={client.photo} alt="Client" className="w-32 h-32 object-cover rounded-lg" style={{ backgroundColor: 'transparent' }} />
            ) : (
              <div className="w-32 h-32 rounded-lg" style={{ backgroundColor: 'transparent' }} />
            )}
          </div>


          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" dir="rtl">
            {[
              ['رقم الترخيص', 'licenseNumber'],
              ['اسم الملف', 'fileName'],
              ['الاسم الكامل', 'fullName'],
              ['تاريخ الميلاد', 'dateOfBirth'],
              ['الجنسية', 'nationality'],
              ['الرقم الوطني/جواز السفر', 'nationalIdOrPassport'],
              ['الإقامة', 'residence'],
              ['الحالة الاجتماعية', 'maritalStatus'],
              ['ترتيب العائلة', 'familyOrder'],
              ['المستوى التعليمي', 'educationLevel'],
              ['مجال الدراسة', 'fieldOfStudy'],
              ['الوظيفة الحالية', 'currentJob'],
              ['الوظيفة السابقة', 'previousJob'],
              ['الحالة الصحية', 'healthStatus'],
              ['الديانة/المذهب', 'religionSect'],
              ['الدور في الملف', 'roleInFile'],
              ['رقم التتبع', 'trackingNumber'],
              ['فئة الملف', 'fileCategory'],
              ['نوع الملف', 'fileType'],
              ['تاريخ التسجيل', 'registrationDate'],
              ['تاريخ فتح الملف', 'openDate'],
              ['السفارة', 'embassy'],
              ['الحالة', 'status'],
              ['تاريخ القرار النهائي', 'finalDecisionDate'],
              ['النتيجة', 'result'],
            ].map(([label, field]) => (
              <div key={field} className="flex items-center gap-4">
                <label className="w-40 text-right text-sm font-medium">{label}</label>
                {field === 'status' ? (
                  editingClient ? (
                    <select
                      value={clientData[field] || ''}
                      onChange={(e) => setClientData({ ...clientData, [field]: e.target.value })}
                      className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm"
                      style={{
                        color: clientData[field] === 'completed' ? '#16a34a' : 
                               clientData[field] === 'rejected' ? '#dc2626' : 
                               clientData[field] === 'suspended' ? '#f59e0b' :
                               clientData[field] === 'under_review' ? '#3b82f6' : '#374151'
                      }}
                    >
                      <option value="">اختر الحالة</option>
                      <option value="completed" style={{ color: '#16a34a', fontWeight: '500' }}>مكتمل</option>
                      <option value="suspended" style={{ color: '#f59e0b', fontWeight: '500' }}>معلق</option>
                      <option value="under_review" style={{ color: '#3b82f6', fontWeight: '500' }}>جاري المراجعة</option>
                      <option value="rejected" style={{ color: '#dc2626', fontWeight: '500' }}>تم الرفض</option>
                    </select>
                  ) : (
                    <div className="flex-1">
                      <div className="text-sm">
                        {client?.[field] === 'completed' ? 
                          <span className="text-green-600 font-medium">مكتمل</span> : 
                         client?.[field] === 'suspended' ? 
                          <span className="text-yellow-600 font-medium">معلق</span> : 
                         client?.[field] === 'under_review' ? 
                          <span className="text-blue-600 font-medium">جاري المراجعة</span> : 
                         client?.[field] === 'rejected' ? 
                          <span className="text-red-600 font-medium">تم الرفض</span> : 
                         <span className="text-gray-700">{client?.[field] || '-'}</span>}
                      </div>
                    </div>
                  )
                ) : field === 'result' ? (
                  editingClient ? (
                    <select
                      value={clientData[field] || ''}
                      onChange={(e) => setClientData({ ...clientData, [field]: e.target.value })}
                      className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm"
                      style={{
                        color: clientData[field] === 'Approved' ? '#16a34a' : 
                               clientData[field] === 'Rejected' ? '#dc2626' : '#374151'
                      }}
                    >
                      <option value="">اختر النتيجة</option>
                      <option value="Approved" style={{ color: '#16a34a', fontWeight: '500' }}>تمت الموافقة</option>
                      <option value="Rejected" style={{ color: '#dc2626', fontWeight: '500' }}>تم الرفض</option>
                    </select>
                  ) : (
                    <div className="flex-1">
                      <div className="text-sm">
                        {client?.[field] === 'Approved' ? 
                          <span className="text-green-600 font-medium">تمت الموافقة</span> : 
                         client?.[field] === 'Rejected' ? 
                          <span className="text-red-600 font-medium">تم الرفض</span> : 
                         <span className="text-gray-700">{client?.[field] || '-'}</span>}
                      </div>
                    </div>
                  )
                ) : editingClient ? (
                  <input
                    type="text"
                    value={clientData[field] || ''}
                    onChange={(e) => {
                      const newValue = e.target.value;
                      setClientData({ ...clientData, [field]: newValue });
                    }}
                    className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm"
                    placeholder={field === 'finalDecisionDate' ? '' : ''}
                  />
                ) : (
                  <div className="flex-1 text-sm text-gray-700">{client?.[field] || '-'}</div>
                )}
              </div>
            ))}
            
           
            <div className="col-span-full flex items-start gap-4">
              <label className="w-40 text-right text-sm font-medium">أقوال العميل</label>
              {editingClient ? (
                <div className="flex-1">
                  <textarea
                    value={clientData.clientStatement || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      const isOnlyNumbers = /^[\d\s\-\.\,]*$/.test(value) && /\d/.test(value);
                      
                      if (isOnlyNumbers && value.trim() !== '') {
                        setValidationErrors({ ...validationErrors, clientStatement: 'لا يمكن إدخال أرقام فقط في أقوال العميل' });
                        return;
                      } else {
                        const newErrors = { ...validationErrors };
                        delete newErrors.clientStatement;
                        setValidationErrors(newErrors);
                      }
                      
                      setClientData({ ...clientData, clientStatement: value });
                    }}
                    className={`w-full border rounded px-3 py-2 text-sm h-32 ${
                      validationErrors.clientStatement ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {validationErrors.clientStatement && (
                    <p className="text-red-500 text-xs mt-1">{validationErrors.clientStatement}</p>
                  )}
                </div>
              ) : (
                <div className="flex-1 text-sm text-gray-700 whitespace-pre-wrap">{client?.clientStatement || '-'}</div>
              )}
            </div>
            
            <div className="col-span-full flex items-start gap-4">
              <label className="w-40 text-right text-sm font-medium">ملاحظات</label>
              {editingClient ? (
                <div className="flex-1">
                  <textarea
                    value={clientData.notes || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      const isOnlyNumbers = /^[\d\s\-\.\,]*$/.test(value) && /\d/.test(value);
                      
                      if (isOnlyNumbers && value.trim() !== '') {
                        setValidationErrors({ ...validationErrors, notes: ' ' });
                        return;
                      } else {
                        const newErrors = { ...validationErrors };
                        delete newErrors.notes;
                        setValidationErrors(newErrors);
                      }
                      
                      setClientData({ ...clientData, notes: value });
                    }}
                    className={`w-full border rounded px-3 py-2 text-sm h-32 ${
                      validationErrors.notes ? 'border-red-500' : 'border-gray-300'
                    }`}
                  
                  />
                  {validationErrors.notes && (
                    <p className="text-red-500 text-xs mt-1">{validationErrors.notes}</p>
                  )}
                </div>
              ) : (
                <div className="flex-1 text-sm text-gray-700 whitespace-pre-wrap">{client?.notes || '-'}</div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4 text-center">أفراد الأسرة</h2>
          {family.length === 0 ? (
            <p className="text-gray-500 text-center py-8">لا يوجد أفراد أسرة</p>
          ) : (
            <div className="space-y-6">
              {family.map((member) => {
                const isEditing = editingMemberId === member._id;
                return (
                  <div key={member._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">{member.fullName || 'عضو الأسرة'}</h3>
                      {!isEditing ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleDeleteMember(member._id, member.fullName)}
                            className="px-4 py-2 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                          >
                            حذف
                          </button>
                          <button
                            onClick={() => handleEditMember(member)}
                            className="px-4 py-2 border border-gray-400 rounded text-sm hover:bg-gray-50"
                          >
                            تعديل
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSaveMember(member._id)}
                            className="px-4 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                          >
                            حفظ
                          </button>
                          <button
                            onClick={() => {
                              setEditingMemberId(null);
                              setMemberPhotoFile(null);
                            }}
                            className="px-4 py-2 border border-gray-400 rounded text-sm hover:bg-gray-50"
                          >
                            إلغاء
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="mb-4 flex justify-center">
                      {isEditing ? (
                        <div className="text-center">
                          <label className="cursor-pointer">
                            <div className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center hover:border-gray-400">
                              {memberPhotoFile ? (
                                <img src={URL.createObjectURL(memberPhotoFile)} alt="Preview" className="w-full h-full object-cover rounded-lg" style={{ backgroundColor: 'transparent' }} />
                              ) : member?.photo ? (
                                <img src={member.photo} alt="Member" className="w-full h-full object-cover rounded-lg" style={{ backgroundColor: 'transparent' }} />
                              ) : (
                                <span className="text-gray-400 text-xs">تحميل صورة</span>
                              )}
                            </div>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleMemberPhotoChange}
                            />
                          </label>
                        </div>
                      ) : member?.photo ? (
                        <img src={member.photo} alt={member.fullName} className="w-24 h-24 object-cover rounded-lg" style={{ backgroundColor: 'transparent' }} />
                      ) : (
                        <div className="w-24 h-24 rounded-lg" style={{ backgroundColor: 'transparent' }} />
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4" dir="rtl">
                      {[
                        ['الاسم الكامل', 'fullName'],
                        ['تاريخ الميلاد', 'dateOfBirth'],
                        ['الجنسية', 'nationality'],
                        ['الرقم الوطني/جواز', 'nationalIdOrPassport'],
                        ['مكان الإقامة', 'residence'],
                        ['الحالة الاجتماعية', 'maritalStatus'],
                        ['مستوى التعليم', 'educationLevel'],
                        ['الترتيب داخل العائلة', 'familyOrder'],
                        ['مجال الدراسة', 'fieldOfStudy'],
                        ['العمل الحالي', 'currentJob'],
                        ['مكان العمل السابق', 'previousJob'],
                        ['الحالة الصحية', 'healthStatus'],
                        ['الدين والطائفة', 'religionSect'],
                        ['الصفة في الملف', 'roleInFile'],
                      ].map(([label, field]) => (
                        <div key={field} className="flex items-center gap-4">
                          <label className="w-40 text-right text-sm font-medium">{label}</label>
                          {isEditing ? (
                            <input
                              type="text"
                              value={memberData[field] || ''}
                              onChange={(e) => setMemberData({ ...memberData, [field]: e.target.value })}
                              className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm"
                            />
                          ) : (
                            <div className="flex-1 text-sm text-gray-700">{member[field] || '-'}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

      
          <div className="mt-6 flex justify-center">
            <button
              onClick={addNewFamilyMember}
              className="px-8 py-2 bg-[#1a365d] text-white rounded hover:bg-[#2a475d] transition-colors"
            >
              إضافة فرد جديد للأسرة
            </button>
          </div>

        
          {showAddFamilySection && newFamilyMembers.length > 0 && (
            <div className="mt-6">
              {newFamilyMembers.map((member) => (
                <div key={member.id} className="border border-gray-200 rounded-lg p-4 mb-4 ">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => saveNewFamilyMember(member.id)}
                        className="px-4 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                      >
                        حفظ
                      </button>
                      <button
                        onClick={() => removeNewFamilyMember(member.id)}
                        className="px-4 py-2 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                      >
                        حذف
                      </button>
                    </div>
                  </div>

       
                  <div className="mb-4 flex justify-center">
                    <div className="text-center">
                      <label className="cursor-pointer">
                        <div className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center hover:border-gray-400">
                          {member.photoPreview ? (
                            <img src={member.photoPreview} alt="Preview" className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <span className="text-gray-400 text-xs">تحميل صورة</span>
                          )}
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleNewFamilyPhotoUpload(member.id, e.target.files?.[0] || null)}
                        />
                      </label>
                    </div>
                  </div>

              
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4" dir="rtl">
                    {[
                      ['الاسم الكامل', 'fullName'],
                      ['تاريخ الميلاد', 'dateOfBirth'],
                      ['الجنسية', 'nationality'],
                      ['الرقم الوطني/جواز', 'nationalIdOrPassport'],
                      ['مكان الإقامة', 'residence'],
                      ['الحالة الاجتماعية', 'maritalStatus'],
                      ['مستوى التعليم', 'educationLevel'],
                      ['الترتيب داخل العائلة', 'familyOrder'],
                      ['مجال الدراسة', 'fieldOfStudy'],
                      ['العمل الحالي', 'currentJob'],
                      ['مكان العمل السابق', 'previousJob'],
                      ['الحالة الصحية', 'healthStatus'],
                      ['الدين والطائفة', 'religionSect'],
                      ['الصفة في الملف', 'roleInFile'],
                    ].map(([label, field]) => (
                      <div key={field} className="flex items-center gap-4">
                        <label className="w-40 text-right text-sm font-medium">{label}</label>
                        <input
                          type="text"
                          value={member[field] || ''}
                          onChange={(e) => updateNewFamilyMember(member.id, field, e.target.value)}
                          className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Detailes;


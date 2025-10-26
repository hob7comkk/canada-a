import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { adminAPI, familyAPI } from "../../services/api";
import { toast } from "react-hot-toast";

const InfoRow = ({ onEdit, onDelete, onSave, onCancel, isEditing, isDraft, canEdit }) => (
  <div className="flex items-center justify-end gap-2">
    {isEditing ? (
      <>
        <button onClick={onSave} className="w-28 h-6 border border-green-600 text-green-700 rounded text-xs flex items-center justify-center">
          حفظ
        </button>
        <button onClick={onCancel} className="w-28 h-6 border border-gray-400 rounded text-xs flex items-center justify-center">
          إلغاء
        </button>
      </>
    ) : (
      <>
        {canEdit ? (
    <button onClick={onEdit} className="w-28 h-6 border border-gray-400 rounded text-xs flex items-center justify-center">
      تعديل
    </button>
        ) : null}
    <button onClick={onDelete} className="w-28 h-6 border border-red-500 text-red-600 rounded text-xs flex items-center justify-center">
      {isDraft ? "إلغاء" : "حذف"}
    </button>
      </>
    )}
      </div>
);

const PreviewBox = ({ onPickFile, doc }) => {
  const inputRef = useRef(null);

  const handleClick = () => {
    if (inputRef.current) inputRef.current.click();
  };

  const handleChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file && onPickFile) onPickFile(file);
    e.target.value = "";
  };

  const isPdf = (doc?.type === "pdf") || (doc?.format === "application/pdf");
  const showImage = !!(doc?.previewUrl || (doc?.url && doc?.type === "image"));

  return (
    <div
      className="w-[170px] h-[170px] border-2 border-gray-900 rounded flex items-center justify-center cursor-pointer"
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") handleClick();
      }}
    >
      <input
        type="file"
        ref={inputRef}
        className="hidden"
        onChange={handleChange}
        accept="image/*,application/pdf"
      />
      <div className="w-[120px] h-[120px] border-2 border-gray-900 relative flex items-center justify-center overflow-hidden bg-white">
        {showImage ? (
          <img src={doc.previewUrl || doc.url} alt="" className="max-w-full max-h-full object-contain" />
        ) : isPdf ? (
          <svg viewBox="0 0 64 80" className="w-14 h-14" aria-hidden>
            <rect x="8" y="4" width="40" height="56" rx="4" ry="4" fill="#f2f2f2" stroke="#1f2937" strokeWidth="2" />
            <rect x="8" y="4" width="24" height="12" fill="#ffffff" />
            <rect x="8" y="36" width="48" height="16" rx="2" ry="2" fill="#e02424" />
            <text x="32" y="48" textAnchor="middle" fontSize="16" fontWeight="700" fill="#ffffff">PDF</text>
            <path d="M16 22h24M16 28h24" stroke="#9ca3af" strokeWidth="2" />
          </svg>
        ) : null}
      <div className="absolute -top-2 -left-2 w-6 h-6 border-2 border-gray-900" />
      <div className="absolute -top-2 -right-2 w-6 h-6 border-2 border-gray-900" />
      <div className="absolute -bottom-2 -left-2 w-6 h-6 border-2 border-gray-900" />
      <div className="absolute -bottom-2 -right-2 w-6 h-6 border-2 border-gray-900" />
              </div>
            </div>
);
};

const DocumentRow = ({ doc, isEditing, onFieldChange, onEdit, onDelete, onPickFile, onSave, onCancel }) => (
  <div className="grid grid-cols-12 gap-4 items-center">
    <div className="col-span-12 md:col-span-8 order-2 md:order-1" dir="rtl">
      <div className="grid grid-cols-2 gap-y-2 text-sm">
        <div className="text-right">اسم عربي</div>
        {isEditing ? (
          <input
            className="text-left text-gray-700 border border-gray-300 rounded px-2 py-1"
            defaultValue={doc?.nameAr || ""}
            onChange={(e) => onFieldChange("nameAr", e.target.value)}
          />
        ) : (
          <div className="text-left text-gray-700">{doc?.nameAr || "-"}</div>
        )}

        <div className="text-right">تاريخ لدي</div>
        {isEditing ? (
          <input
            className="text-left text-gray-700 border border-gray-300 rounded px-2 py-1"
            defaultValue={doc?.ownerDate || ""}
            onChange={(e) => onFieldChange("ownerDate", e.target.value)}
          />
        ) : (
          <div className="text-left text-gray-700">{doc?.ownerDate || "-"}</div>
        )}

        <div className="text-right">الاسم انكليزي</div>
        {isEditing ? (
          <input
            className="text-left text-gray-700 border border-gray-300 rounded px-2 py-1"
            defaultValue={doc?.nameEn || ""}
            onChange={(e) => onFieldChange("nameEn", e.target.value)}
          />
        ) : (
          <div className="text-left text-gray-700">{doc?.nameEn || "-"}</div>
        )}

        <div className="text-right">تاريخ لدى العميل</div>
        {isEditing ? (
          <input
            className="text-left text-gray-700 border border-gray-300 rounded px-2 py-1"
            defaultValue={doc?.clientDate || ""}
            onChange={(e) => onFieldChange("clientDate", e.target.value)}
          />
        ) : (
          <div className="text-left text-gray-700">{doc?.clientDate || "-"}</div>
        )}
              </div>
      <div className="mt-3 flex justify-end">
        <InfoRow
          onEdit={onEdit}
          onDelete={onDelete}
          onSave={onSave}
          onCancel={onCancel}
          isEditing={isEditing}
          isDraft={!!doc._isDraft}
          canEdit={doc._globalIndex !== undefined || !!doc._memberId}
        />
            </div>
          </div>
    <div className="col-span-12 md:col-span-4 order-1 md:order-2 flex justify-center md:justify-end">
      <PreviewBox onPickFile={(isEditing || !!doc._isDraft) ? onPickFile : undefined} doc={doc} />
        </div>
      </div>
);

const ClientHeader = ({ person }) => (
  <div className="grid grid-cols-12 gap-4 items-center" dir="rtl">
    <div className="col-span-12 md:col-span-10 order-2 md:order-1">
      <div className="text-sm flex items-center gap-2">
        <div className="text-right">الاسم</div>
        <div className="text-gray-800">{person?.fullName || "-"}</div>
                          </div>
                            </div>
    <div className="col-span-12 md:col-span-2 order-1 md:order-2 flex items-center gap-3 md:justify-end">
      <div className="w-12 h-12 rounded overflow-hidden" style={{ backgroundColor: 'transparent' }}>
        {person?.photo ? (
          <img src={person.photo} alt="" className="w-full h-full object-cover" style={{ backgroundColor: 'transparent' }} />
        ) : null}
      </div>
                            </div>
                          </div>
);

const Section = ({ docs, isEditingMap, onStartEdit, onDelete, onPickFileForRow, onFieldChange, onAdd, onSaveRow, onCancelRow }) => (
  <div className="p-4 space-y-6">
    {docs.length === 0 ? (
      <div className="text-center text-sm text-gray-500">لا توجد وثائق</div>
    ) : (
      docs.map((d) => {
        const rowKey = d._isDraft
          ? d._draftId
          : (d._globalIndex !== undefined && d._globalIndex !== null)
            ? `c_${d._globalIndex}`
            : `f_${d._memberId}_${d._memberActiveIndex}`;
        return (
        <DocumentRow
            key={`doc_${rowKey}`}
          doc={d}
            isEditing={!!(isEditingMap[rowKey] || d._isDraft)}
            onFieldChange={(field, value) => onFieldChange(rowKey, field, value, d._isDraft)}
            onEdit={() => onStartEdit(rowKey, d._isDraft)}
            onDelete={() => onDelete({
              index: d._globalIndex,
              isDraft: !!d._isDraft,
              memberId: d._memberId,
              memberActiveIndex: d._memberActiveIndex,
              url: d.url,
              draftId: d._draftId,
            })}
            onPickFile={(file) => onPickFileForRow(d, file, rowKey)}
          onSave={() => onSaveRow(d, rowKey)}
          onCancel={() => onCancelRow(d, rowKey)}
          />
        );
      })
    )}
    <div className="flex flex-col items-center gap-3">
                          <button
        onClick={onAdd}
        className="px-6 py-1.5 text-white rounded"
        style={{ backgroundColor: "#21385b" }}
      >
        إضافة
      </button>
                        </div>
                          </div>
);

const Documents = () => {
  const { clientId } = useParams();
  const [client, setClient] = useState(null);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [editingMap, setEditingMap] = useState({});
  const [editedValues, setEditedValues] = useState({});
  const addInputRef = useRef({});
  const [draftsByKey, setDraftsByKey] = useState({});
  const [selectedFiles, setSelectedFiles] = useState({});
  const [previews, setPreviews] = useState({});

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [clientRes, familyRes] = await Promise.all([
          adminAPI.getClient(clientId),
          familyAPI.listByClient(clientId),
        ]);
        const clientData = clientRes?.data || clientRes;
        const familyData = familyRes?.data || familyRes;
        setClient(clientData);
        setFamilyMembers(Array.isArray(familyData) ? familyData : []);
      } catch (e) {
        toast.error("تعذر تحميل بيانات العميل");
      } finally {
        setLoading(false);
      }
    };
    if (clientId) load();
  }, [clientId]);

  useEffect(() => {
    const loadDocs = async () => {
      if (!clientId) return;
      try {
        setLoadingDocs(true);
        const res = await adminAPI.getDocuments(clientId);
        const list = res?.data || [];
        setDocuments(Array.isArray(list) ? list : []);
        setEditingMap({});
        setEditedValues({});
      } catch (e) {
        toast.error("تعذر تحميل الوثائق");
      } finally {
        setLoadingDocs(false);
      }
    };
    loadDocs();
  }, [clientId]);

  const handleUpload = async (file, familyMemberId, draftId) => {
    if (!clientId || !file) return;
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (familyMemberId) formData.append("familyMemberId", familyMemberId);
      const draft = draftId ? Object.values(draftsByKey).flat().find((d) => d._draftId === draftId) : null;
      if (draft) {
        if (draft.nameAr) formData.append("nameAr", draft.nameAr);
        if (draft.nameEn) formData.append("nameEn", draft.nameEn);
        if (draft.clientDate) formData.append("clientDate", draft.clientDate);
        if (draft.ownerDate) formData.append("ownerDate", draft.ownerDate);
      }
      await adminAPI.uploadDocument(clientId, formData);
      toast.success("تم رفع الوثيقة بنجاح");
      const res = await adminAPI.getDocuments(clientId);
      setDocuments(res?.data || []);
      // refresh family members if the upload was for one of them
      if (familyMemberId) {
        try {
          const famRes = await familyAPI.listByClient(clientId);
          const famList = famRes?.data || famRes;
          setFamilyMembers(Array.isArray(famList) ? famList : []);
        } catch {}
      }
      // remove the draft after successful upload
      if (draftId) {
        setDraftsByKey((p) => {
          const n = { ...p };
          for (const k of Object.keys(n)) n[k] = n[k].filter((d) => d._draftId !== draftId);
          return n;
        });
      }
    } catch (e) {
      toast.error("فشل رفع الوثيقة");
    }
  };

  const handleStartEdit = (rowKey, isDraft) => {
    if (isDraft) return; // drafts already editable
    setEditingMap((p) => ({ ...p, [rowKey]: true }));
  };

  const handleFieldChange = (rowKey, field, value, isDraft) => {
    if (isDraft) {
      // update draft values
      setDraftsByKey((p) => {
        const n = { ...p };
        for (const k of Object.keys(n)) {
          n[k] = n[k].map((d) => (d._draftId === rowKey ? { ...d, [field]: value } : d));
        }
        return n;
      });
      return;
    }
    setEditedValues((p) => ({
      ...p,
      [rowKey]: {
        ...(p[rowKey] || {}),
        [field]: value,
      },
    }));
  };

  const handleDelete = async (payloadOrIndex, isDraftFlag) => {
    const isObjectPayload = typeof payloadOrIndex === "object" && payloadOrIndex !== null;
    const isDraft = isObjectPayload ? payloadOrIndex.isDraft : isDraftFlag;
    const draftId = isObjectPayload ? payloadOrIndex.draftId : undefined;
    if (isDraft) {
      setDraftsByKey((p) => {
        const n = { ...p };
        for (const k of Object.keys(n)) n[k] = n[k].filter((d) => d._draftId !== (draftId || payloadOrIndex));
        return n;
      });
      return;
    }
    try {
      if (isObjectPayload && payloadOrIndex.memberId) {
        let activeIdx = Number(payloadOrIndex.memberActiveIndex);
        if (Number.isNaN(activeIdx)) {
          const member = (familyMembers || []).find((m) => (m._id || m.id) === payloadOrIndex.memberId);
          if (member) {
            const active = (member.documents || []).filter((d) => d.isActive !== false);
            const matchIdx = active.findIndex((d) => d.url === payloadOrIndex.url);
            if (matchIdx >= 0) activeIdx = matchIdx;
          }
        }
        await familyAPI.deleteDocument(payloadOrIndex.memberId, activeIdx);
      } else {
        const index = Number(isObjectPayload ? payloadOrIndex.index : payloadOrIndex);
      await adminAPI.deleteDocument(clientId, index);
      }
      toast.success("تم حذف الوثيقة");
      const res = await adminAPI.getDocuments(clientId);
      setDocuments(res?.data || []);
      try {
        const famRes = await familyAPI.listByClient(clientId);
        const famList = famRes?.data || famRes;
        setFamilyMembers(Array.isArray(famList) ? famList : []);
      } catch {}
    } catch {}
  };

  const handleSaveAll = async () => {

    const updates = Object.entries(editedValues);
    try {
      for (const [idxStr, payload] of updates) {
        const idx = Number(idxStr);
        await adminAPI.updateDocument(clientId, idx, payload);
      }
      const res = await adminAPI.getDocuments(clientId);
      setDocuments(res?.data || []);
      setEditingMap({});
      setEditedValues({});
      toast.success("تم الحفظ");
    } catch {
      toast.error("فشل الحفظ");
    }
  };

  const handleSaveSingle = async (rowKey, isDraft, memberContext) => {
    const payload = editedValues[rowKey];
    const selectedFile = selectedFiles[rowKey];
    if (!isDraft && !payload && !selectedFile) {
      toast.success("لا توجد تغييرات");
      return;
    }
    try {
      const isFamilyCtx = !!(memberContext && memberContext.memberId != null);
      const derivedMemberId = typeof rowKey === 'string' && rowKey.startsWith('f_')
        ? rowKey.split('_')[1]
        : undefined;
      const effectiveMemberId = isFamilyCtx ? memberContext.memberId : derivedMemberId;
      const isFamily = !!effectiveMemberId;

      if (isDraft) {
        const draftId = rowKey;
        const formData = new FormData();
        const draftObj = Object.values(draftsByKey).flat().find((d) => d._draftId === draftId);
        const fileFromDraft = draftObj?._selectedFile;
        if (!fileFromDraft) {
          toast.error("يرجى اختيار ملف أولاً");
          return;
        }
        const draftMemberId = draftObj?._memberId;
        const finalMemberId = effectiveMemberId || draftMemberId;
        formData.append("file", fileFromDraft);
        if (finalMemberId) formData.append("familyMemberId", finalMemberId);
        if (draftObj?.nameAr) formData.append("nameAr", draftObj.nameAr);
        if (draftObj?.nameEn) formData.append("nameEn", draftObj.nameEn);
        if (draftObj?.clientDate) formData.append("clientDate", draftObj.clientDate);
        if (draftObj?.ownerDate) formData.append("ownerDate", draftObj.ownerDate);
        await adminAPI.uploadDocument(clientId, formData);
      } else {
        if (payload && Object.keys(payload).length) {
          if (isFamily) {
            await familyAPI.updateDocument(effectiveMemberId, Number(memberContext?.memberActiveIndex), payload);
          } else {
            const clientIndex = typeof rowKey === 'string' && rowKey.startsWith('c_') ? Number(rowKey.slice(2)) : Number(rowKey);
            await adminAPI.updateDocument(clientId, clientIndex, payload);
          }
        }
        if (selectedFile) {
          const formData = new FormData();
          formData.append("file", selectedFile);
          if (isFamily && effectiveMemberId) formData.append("familyMemberId", effectiveMemberId);
          if (payload?.nameAr) formData.append("nameAr", payload.nameAr);
          if (payload?.nameEn) formData.append("nameEn", payload.nameEn);
          if (payload?.clientDate) formData.append("clientDate", payload.clientDate);
          if (payload?.ownerDate) formData.append("ownerDate", payload.ownerDate);
          await adminAPI.uploadDocument(clientId, formData);
          const fresh = await adminAPI.getDocuments(clientId);
          setDocuments(fresh?.data || []);
        }
      }
      toast.success("تم حفظ الوثيقة");
      {
      const res = await adminAPI.getDocuments(clientId);
      setDocuments(res?.data || []);
      }
      try {
        const famRes = await familyAPI.listByClient(clientId);
        const famList = famRes?.data || famRes;
        setFamilyMembers(Array.isArray(famList) ? famList : []);
      } catch {}
      setEditingMap((p) => ({ ...p, [rowKey]: false }));
      setEditedValues((p) => {
        const n = { ...p };
        delete n[rowKey];
        return n;
      });
      setSelectedFiles((p) => {
        const n = { ...p };
        delete n[rowKey];
        return n;
      });
      setPreviews((p) => {
        const n = { ...p };
        delete n[rowKey];
        return n;
      });
      if (isDraft) {
        setDraftsByKey((prev) => {
          const n = { ...prev };
          for (const k of Object.keys(n)) n[k] = (n[k] || []).filter((d) => d._draftId !== rowKey);
          return n;
        });
      }
    } catch {}
  };

  const handleCancelSingle = (docRow, rowKey) => {
    if (docRow._isDraft) {
      setDraftsByKey((p) => {
        const n = { ...p };
        for (const k of Object.keys(n)) n[k] = (n[k] || []).filter((d) => d._draftId !== rowKey);
        return n;
      });
      return;
    }
    const idx = rowKey;
    setEditingMap((p) => ({ ...p, [idx]: false }));
    setEditedValues((p) => {
      const n = { ...p };
      delete n[idx];
      return n;
    });
    setSelectedFiles((p) => {
      const n = { ...p };
      delete n[idx];
      return n;
    });
    setPreviews((p) => {
      const n = { ...p };
      delete n[idx];
      return n;
    });
  };

  const people = useMemo(() => {
    const arr = [];
    if (client) arr.push({ ...client, _type: "client" });
    if (familyMembers?.length) {
      for (const m of familyMembers) arr.push({ ...m, _type: "family" });
    }
    return arr;
  }, [client, familyMembers]);

  const docsByPersonKey = useMemo(() => {
    const map = {};
    const mk = (p) => (p._type === "family" ? (p._id || p.id) : "client");
    for (let i = 0; i < documents.length; i++) {
      const d = documents[i];
      const key = "client";
      if (!map[key]) map[key] = [];
      map[key].push({ ...d, _globalIndex: i });
    }
    for (const m of familyMembers || []) {
      const key = m._id || m.id;
      if (!map[key]) map[key] = [];
      const allDocs = m.documents || [];
      const activeDocs = allDocs
        .map((d, i) => ({ d, i }))
        .filter((x) => x.d.isActive !== false)
        .map((x) => x.d);
      for (let j = 0; j < activeDocs.length; j++) {
        const d = activeDocs[j];
        map[key].push({ ...d, _memberId: key, _memberActiveIndex: j });
      }
    }
    const withDrafts = (key) => ([...(draftsByKey[key] || []), ...(map[key] || [])]);
    return { map, mk, withDrafts };
  }, [documents, familyMembers, draftsByKey]);

  return (
    <div
      className="min-h-screen bg-white px-4 md:px-8 py-6 font-arabic"
      dir="rtl"
    >
      <button
        onClick={() => window.history.back()}
        className="fixed top-4 right-4 z-50 px-3 py-1 bg-[#21385b] text-white rounded"
      >
        رجوع
      </button>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center font-bold"> الوثائق</div>
        {loading ? (
          <div className="border border-gray-300 rounded p-4 text-center">جار التحميل...</div>
        ) : (
          people.map((p) => {
            const key = p._type === "family" ? (p._id || p.id) : "client";
            const personDocs = docsByPersonKey.withDrafts(key);
            return (
              <div key={`${p._type}_${p._id || p.id}`} className="border border-gray-300 rounded p-4 space-y-4">
                <ClientHeader person={p} />
                {loadingDocs ? (
                  <div className="text-center text-sm text-gray-500">جار تحميل الوثائق...</div>
                ) : (
                  <Section
                    docs={personDocs}
                    isEditingMap={editingMap}
                    onStartEdit={handleStartEdit}
                    onDelete={(idx, isDraft) => handleDelete(idx, isDraft)}
                    onPickFile={(file) => {}}
                    onFieldChange={(idx, field, value, isDraft) => handleFieldChange(idx, field, value, isDraft)}
                    onAdd={() => {
                      const draftId = `draft_${Date.now()}_${Math.random().toString(36).slice(2)}`;
                      const draft = { _isDraft: true, _draftId: draftId, nameAr: "", nameEn: "", clientDate: "", ownerDate: "", _memberId: (p._type === "family" ? (p._id || p.id) : undefined) };
                      setDraftsByKey((p) => ({ ...p, [key]: [draft, ...(p[key] || [])] }));
                      setTimeout(() => {
                        const input = addInputRef.current[`${key}_${draftId}`];
                        if (input) {
                          input.onchange = (e) => {
                            const file = e.target.files && e.target.files[0];
                            if (file) {
                              setDraftsByKey((prev) => {
                                const n = { ...prev };
                                n[key] = (n[key] || []).map((d) => d._draftId === draftId ? { ...d, _selectedFile: file, previewUrl: URL.createObjectURL(file) } : d);
                                return n;
                              });
                            }
                            e.target.value = "";
                          };
                        }
                      }, 0);
                    }}
                    onSaveRow={(docRow, rowKey) => handleSaveSingle(rowKey, !!docRow._isDraft, docRow._memberId ? { memberId: docRow._memberId, memberActiveIndex: docRow._memberActiveIndex } : null)}
                    onCancelRow={(docRow, rowKey) => handleCancelSingle(docRow, rowKey)}
                    onPickFileForRow={(docRow, file, rowKey) => {
                      if (docRow._isDraft) {
                        setDraftsByKey((prev) => {
                          const n = { ...prev };
                          n[key] = (n[key] || []).map((d) => d._draftId === docRow._draftId ? { ...d, _selectedFile: file, previewUrl: URL.createObjectURL(file) } : d);
                          return n;
                        });
                      } else {
                        setSelectedFiles((prev) => ({ ...prev, [rowKey]: file }));
                        setPreviews((prev) => ({ ...prev, [rowKey]: URL.createObjectURL(file) }));
                      }
                    }}
                  />
                )}
            
                {(draftsByKey[key] || []).map((d) => (
                  <input
                    key={`input_${key}_${d._draftId}`}
                    type="file"
                    ref={(el) => {
                      addInputRef.current[`${key}_${d._draftId}`] = el;
                    }}
                    className="hidden"
                    accept="image/*,application/pdf"
                  />
                ))}
                <input
                  type="file"
                  ref={(el) => {
                    addInputRef.current[key] = el;
                  }}
                  className="hidden"
                  accept="image/*,application/pdf"
                  onChange={(e) => {
                    const file = e.target.files && e.target.files[0];
                    if (file) handleUpload(file, p._type === "family" ? (p._id || p.id) : undefined);
                    e.target.value = "";
                  }}
                />
              </div>
            );
          })
        )}
          </div>
      </div>
  );
};

export default Documents;

import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { adminAPI } from "../../services/api";
import Footer from "../../components/Footer";

function ClientDetailes() {
  const { id } = useParams();
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        setLoading(true);
        setError("");
          const [clientRes, docsRes] = await Promise.all([
            adminAPI.getClient(id),
            adminAPI.getDocuments(id).catch(() => ({ data: [] })),
          ]);
          const clientObj = clientRes?.data || clientRes?.data?.client || null;
          setClient(clientObj);
          const docsFromApi = Array.isArray(docsRes?.data?.documents)
            ? docsRes.data.documents
            : (Array.isArray(docsRes?.data) ? docsRes.data : []);
          const docsFromClient = Array.isArray(clientObj?.documents) ? clientObj.documents : [];
          const docs = (docsFromClient.length ? docsFromClient : docsFromApi) || [];
          setDocuments(docs);
      } catch (e) {
        setError("Failed to load client details");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const ui = useMemo(() => {
    const baseURL = import.meta.env.VITE_API_URL || "";
    const withAbsolute = (url) => {
      if (!url) return url;
      if (/^https?:\/\//i.test(url)) return url;
   
      const path = url.startsWith("/") ? url : `/${url}`;
      return `${baseURL}${path}`;
    };
    const c = client || {};
   
    const imageDoc = (documents || []).find((d) => {
      const mime = (d?.mimeType || d?.contentType || d?.format || d?.type || "").toLowerCase();
      const name = (d?.originalName || d?.fileName || d?.name || "").toLowerCase();
      return mime.startsWith("image/") || mime.includes("image") || /\.(png|jpe?g|webp|gif)$/i.test(name);
    });
    const name = c.fullName || c.name || c.full_name || `${c.firstName || c.first_name || ""} ${c.lastName || c.last_name || ""}`.trim() || "-";
      return {
        name,
        dateOfBirth: c.dateOfBirth || c.date_of_birth || c.dob || "-",
        nationalNumber: c.nationalNumber || c.national_number || c.nationalIdOrPassport || c.passportNumber || c.passport_number || c.nationalId || c.national_id || "-",
        nationality: c.nationality || c.country || c.nationalityAr || c.nationality_en || "-",
        residence: c.residence || c.placeOfResidence || c.place_of_residence || c.city || c.address || "-",
        maritalStatus: c.maritalStatus || c.marital_status || "-",
        positionInFamily: c.positionInFamily || c.familyPosition || c.position_in_family || c.familyOrder || c.family_order || "-",
        educationLevel: c.educationLevel || c.education || c.education_level || "-",
        fieldOfStudy: c.fieldOfStudy || c.field_of_study || "-",
        currentOccupation: c.currentOccupation || c.currentJob || c.job || c.current_occupation || "-",
        previousWorkplace: c.previousWorkplace || c.previousJob || c.previous_workplace || "-",
        healthStatus: c.healthStatus || c.health_status || "-",
        religionAndSect: c.religionAndSect || c.religionSect || c.religion || c.religion_and_sect || "-",
        roleInFile: c.roleInFile || c.role || c.role_in_file || "-",
        licenseNumber: c.licenseNumber || c.license_number || "-",
        embassy: c.embassy || "-",
        trackingNumber: c.trackingNumber || c.tracking_number || "-",
        fileCategory: c.fileCategory || c.file_category || "-",
        fileType: c.fileType || c.file_type || "-",
        registrationDate: c.registrationDate || c.registration_date || "-",
        openDate: c.openDate || c.open_date || "-",
        status: c.status || "-",
        result: c.result || "-",
        clientStatement: c.clientStatement || "",
        notes: c.notes || "",
        avatarUrl: withAbsolute(imageDoc?.url || imageDoc?.fileUrl || imageDoc?.path) || withAbsolute(c.photo || c.photoUrl || c.avatar) || "https://i.pravatar.cc/160?img=12",
      };
  }, [client, documents]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading client details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-600">{error}</div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-700">No client found.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white overflow-x-hidden" style={{ fontFamily: "Times New Roman, serif" }}>
      <div className="relative  border-b border-[#21385b]">
        <div className="max-w-full px-6 py-4 flex items-center gap-6">
          <img
            src="https://www.canada.ca/etc/designs/canada/wet-boew/assets/sig-blk-en.svg"
            alt="Government of Canada"
            className="w-72 h-auto"
          />
        </div>
        <div className="h-0.5 bg-[#21385b]"></div>
        <div className="absolute left-0 bottom-0 translate-y-full bg-[#21385b] text-white px-4 py-2 text-sm font-medium">
        More Details
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-center">
          <img
            src={ui.avatarUrl}
            alt="Client"
            className="w-28 h-28 object-cover rounded-sm shadow"
            style={{ backgroundColor: 'transparent' }}
          />
        </div>

        <div className="mt-10 space-y-4 text-base">
          {[
            { label: 'Full Name', value: ui.name },
            { label: 'Date of Birth', value: ui.dateOfBirth },
            { label: 'National Number | Passport', value: ui.nationalNumber },
            { label: 'Nationality', value: ui.nationality },
            { label: 'Place of Residence', value: ui.residence },
            { label: 'Marital Status', value: ui.maritalStatus },
            { label: 'Position in Family', value: ui.positionInFamily },
            { label: 'Education Level', value: ui.educationLevel },
            { label: 'Field of Study', value: ui.fieldOfStudy },
            { label: 'Current Occupation', value: ui.currentOccupation },
            { label: 'Previous Workplace', value: ui.previousWorkplace },
            { label: 'Health Status', value: ui.healthStatus },
            { label: 'Religion and Sect', value: ui.religionAndSect },
            { label: 'Role in File', value: ui.roleInFile },
          ].map((row) => (
            <div key={row.label} className="flex items-start justify-between gap-6">
              <span className="text-gray-800 whitespace-nowrap">{row.label}</span>
              <span className="text-gray-900 font-medium text-right flex-1">{row.value || '-'}</span>
            </div>
          ))}
        </div>

        <div className="relative mt-10" style={{ 
          width: '100vw',
          marginLeft: 'calc(-50vw + 50%)',
          marginRight: 'calc(-50vw + 50%)'
        }}>
          <div className="border-t-4 border-[#21385b]"></div>
              <div className="mt-0 inline-block bg-[#21385b] text-white px-4 py-2 text-sm font-medium">Personal Documents</div>
            </div>

            <p className="mt-4 text-gray-800 text-base">
          The client’s personal documents submitted to Immigration, Refugees and Citizenship Canada (IRCC)
            </p>

        <div className="mt-6 grid grid-cols-1 gap-8 w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] lg:w-auto lg:relative lg:left-auto lg:right-auto lg:ml-auto lg:mr-8 lg:max-w-4xl lg:-ml-0 lg:-mr-0">
              {(documents || []).length === 0 ? (
            <div className="text-gray-600 text-center py-10">No documents available.</div>
              ) : (
                documents.map((doc, idx) => {
                  const displayTitle = doc?.nameEn || doc?.name || doc?.title || doc?.originalName || `Document ${idx + 1}`;
                  const displayDate = doc?.clientDate || doc?.client_date || "";
                  const href = (() => {
                    const raw = doc?.url || doc?.fileUrl || doc?.path || "";
                    if (!raw) return "#";
                    if (/^https?:\/\//i.test(raw)) return raw;
                    const baseURL = import.meta.env.VITE_API_URL || "";
                    const path = raw.startsWith("/") ? raw : `/${raw}`;
                    return `${baseURL}${path}`;
                  })();
                  const fmt = (doc?.format || doc?.type || "").toLowerCase();
                  const isPdf = fmt.includes("pdf") || /\.pdf$/i.test(title);
                  const isImage = fmt.includes("image") || /\.(png|jpe?g|webp|gif)$/i.test(displayTitle);
                  return (
                <div key={doc?._id || idx} className="">
                  <a href={href} target="_blank" rel="noopener noreferrer" className="block w-full bg-gray-300 py-10 flex items-center justify-center">
                        {isImage ? (
                      <img src={href} alt={displayTitle} className="w-16 md:w-12 lg:w-8 h-auto object-contain" />
                        ) : (
                      <img src="https://cdn-icons-png.flaticon.com/512/337/337946.png" alt="File" className="w-24 h-24 md:w-20 md:h-20 lg:w-16 lg:h-16 object-contain" />
                        )}
                      </a>
                      <div className="bg-gray-400 text-center text-black py-3">
                        {displayTitle}
                        {displayDate ? (
                          <>
                            <br />
                            {displayDate}
                          </>
                        ) : null}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

        <Footer />
      </div>
    </div>
  );
}

export default ClientDetailes;


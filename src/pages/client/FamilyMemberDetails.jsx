import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { familyAPI, clientAPI } from "../../services/api";
import Footer from "../../components/Footer";

function FamilyMemberDetails() {
  const { memberId } = useParams();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    if (!memberId) return;
    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const memberRes = await familyAPI.getMember(memberId);
        const memberObj = memberRes?.data || memberRes?.data?.member || null;
        setMember(memberObj);
        
    
        const memberDocs = memberObj?.documents || [];

        setDocuments(Array.isArray(memberDocs) ? memberDocs : []);
      } catch (e) {
        setError("Failed to load family member details");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [memberId]);

  const ui = useMemo(() => {
    const baseURL = import.meta.env.VITE_API_URL || "";
    const withAbsolute = (url) => {
      if (!url) return url;
      if (/^https?:\/\//i.test(url)) return url;
      const path = url.startsWith("/") ? url : `/${url}`;
      return `${baseURL}${path}`;
    };
    const m = member || {};

    const imageDoc = (documents || []).find((d) => {
      const mime = (d?.format || d?.type || "").toLowerCase();
      const name = (d?.name || "").toLowerCase();
      return mime === "image" || /\.(png|jpe?g|webp|gif)$/i.test(name);
    });
    const name = m.fullName || m.name || m.full_name || `${m.firstName || m.first_name || ""} ${m.lastName || m.last_name || ""}`.trim() || "-";
    return {
      name,
      dateOfBirth: m.dateOfBirth || m.date_of_birth || m.dob || "-",
      nationalNumber: m.nationalNumber || m.national_number || m.nationalIdOrPassport || m.passportNumber || m.passport_number || m.nationalId || m.national_id || "-",
      nationality: m.nationality || m.country || m.nationalityAr || m.nationality_en || "-",
      residence: m.residence || m.placeOfResidence || m.place_of_residence || m.city || m.address || "-",
      maritalStatus: m.maritalStatus || m.marital_status || "-",
      positionInFamily: m.positionInFamily || m.familyPosition || m.position_in_family || m.familyOrder || m.family_order || "-",
      educationLevel: m.educationLevel || m.education || m.education_level || "-",
      fieldOfStudy: m.fieldOfStudy || m.field_of_study || "-",
      currentOccupation: m.currentOccupation || m.currentJob || m.job || m.current_occupation || "-",
      previousWorkplace: m.previousWorkplace || m.previousJob || m.previous_workplace || "-",
      healthStatus: m.healthStatus || m.health_status || "-",
      religionAndSect: m.religionAndSect || m.religionSect || m.religion || m.religion_and_sect || "-",
      roleInFile: m.roleInFile || m.role || m.role_in_file || "-",
      licenseNumber: m.licenseNumber || m.license_number || "-",
      embassy: m.embassy || "-",
      trackingNumber: m.trackingNumber || m.tracking_number || "-",
      fileCategory: m.fileCategory || m.file_category || "-",
      fileType: m.fileType || m.file_type || "-",
      registrationDate: m.registrationDate || m.registration_date || "-",
      openDate: m.openDate || m.open_date || "-",
      status: m.status || "-",
      result: m.result || "-",
      clientStatement: m.clientStatement || "",
      notes: m.notes || "",
      avatarUrl: withAbsolute(imageDoc?.url) || withAbsolute(m.photo || m.photoUrl || m.avatar) || "https://i.pravatar.cc/160?img=12",
    };
  }, [member, documents]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading family member details...</div>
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

  if (!member) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-700">No family member found.</div>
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
            alt="Family Member"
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
          The family member's personal documents submitted to Immigration, Refugees and Citizenship Canada (IRCC)
        </p>

        <div className="mt-6 grid grid-cols-1 gap-8 w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] lg:w-auto lg:relative lg:left-auto lg:right-auto lg:ml-auto lg:mr-8 lg:max-w-4xl lg:-ml-0 lg:-mr-0">
          {(documents || []).length === 0 ? (
            <div className="text-gray-600 text-center py-10">No documents available.</div>
          ) : (
            documents.map((doc, idx) => {
              const displayTitle = doc?.nameEn || doc?.nameAr || doc?.name || `Document ${idx + 1}`;
              const displayDate = doc?.clientDate || doc?.ownerDate || "";
              const href = doc?.url || "#";
              const fmt = (doc?.format || doc?.type || "").toLowerCase();
              const isPdf = fmt.includes("pdf") || /\.pdf$/i.test(displayTitle);
              const isImage = fmt === "image" || /\.(png|jpe?g|webp|gif)$/i.test(displayTitle);
              return (
                <div key={doc?._id || idx} className="">
                  <a href={href} target="_blank" rel="noopener noreferrer" className="block w-full bg-gray-100 py-10 flex items-center justify-center">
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

export default FamilyMemberDetails;

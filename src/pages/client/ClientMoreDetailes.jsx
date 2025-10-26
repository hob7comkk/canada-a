import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { adminAPI, familyAPI } from "../../services/api";
import Footer from "../../components/Footer";

function ClientMoreDetailes() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [family, setFamily] = useState([]);
  const [loadingFamily, setLoadingFamily] = useState(false);
  const [expandedMemberIds, setExpandedMemberIds] = useState(new Set());
  const [showFamily, setShowFamily] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        setLoading(true);
        const res = await adminAPI.getClient(id);
        setClient(res?.data || res?.data?.client || null);
      } catch (e) {
        setError("Failed to load file details");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        setLoadingFamily(true);
        const res = await familyAPI.listByClient(id);

        const list = res?.data || res?.data?.family || res?.data?.members || [];

        setFamily(Array.isArray(list) ? list : []);
      } catch (e) {

      } finally {
        setLoadingFamily(false);
      }
    })();
  }, [id]);

  const ui = useMemo(() => {
    const c = client || {};
    return {
      photo: c.photo || c.photoUrl || c.avatar,
      registeredUnder: c.fileName || c.fullName || c.name || "-",
      diplomaticMission: c.embassy || "-",
      trackingNumber: c.trackingNumber || "-",
      fileCategory: c.fileCategory || "-",
      fileType: c.fileType || "-",
      registrationDate: c.registrationDate || "-",
      openingDate: c.openDate || "-",
      fileStatus: c.status || "-",
      finalDecisionDate: c.finalDecisionDate || c.decisionDate || "-",
      outcome: c.result || "-",
      notes: c.notes || "",
      nationality: c.nationality || "-",
      nationalNumber: c.nationalIdOrPassport || c.nationalNumber || "-",
      dateOfBirth: c.dateOfBirth || "-",
      principalName: c.fullName || c.name || "-",
    };
  }, [client]);

  const getStatusColorClass = (status) => {
    const normalized = (status || "").toString().toLowerCase().replace(/\s+/g, "_");
    if (["completed", "complete", "done"].includes(normalized)) return "text-green-400";
    if (["under_review", "in_review", "review", "processing"].includes(normalized)) return "text-blue-400";
    if (["suspended", "on_hold", "hold", "paused", "rejected", "reject"].includes(normalized)) return "text-red-400";
    return "text-white";
  };

  const getOutcomeColorClass = (outcome) => {
    if (outcome === "Approved") return "text-green-400";
    if (outcome === "Rejected") return "text-red-400";
    return "text-white";
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-600">{error}</div>;

  return (
    <div className="min-h-screen bg-white text-base sm:text-lg overflow-x-hidden" style={{ fontFamily: "Times New Roman, serif" }}>
      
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
          File Details
        </div>
      </div>

      <div className="w-full px-0 pt-10 sm:pt-12">
        <div className="w-full text-gray-800 leading-relaxed space-y-3 text-justify px-6">
          <p>
            The documentation process includes accurately recording all required data and information, and securely storing it in the designated file. This comprehensive file serves as a primary reference to support the asylum application, providing a clear record of the family structure and personal information for each individual.
          </p>
          <p>
            As the application progresses, applicants must update any new documents or report any changes in the family's situation immediately, to ensure that the file reflects the most up-to-date information. This may include registering newborns, modifying marital status, or updating official identity documents.
          </p>
          <p>
            The Immigration Department continues to review the file based on the information provided, assessing eligibility, and making the necessary reviews when required, as part of the asylum application process.
          </p>
          <p>
            In normal cases, file processing takes no more than one month. Therefore, applicants are advised to maintain continuous communication with their case representative to ensure the process runs smoothly through the various procedural stages.
          </p>
        </div>

      </div>

        <div className="mt-4 w-full bg-[#26374a]">
        <div className="mt-6 flex justify-start">
          <div className=" text-white px-4 py-2 text-sm font-medium inline-block">
            Principal Applicant Information
          </div>
        </div>
            
          <div className="px-0 py-8">
            <div className="flex items-center justify-center">
              {ui.photo ? (
                <img
                  src={ui.photo}
                  alt="Principal"
                  className="w-28 md:w-32 h-28 md:h-32 object-cover rounded-sm shadow ring-4 ring-white/20"
                  style={{ backgroundColor: 'transparent' }}
                />
              ) : (
                <div className="w-28 h-28" style={{ backgroundColor: 'transparent' }} />
              )}
            </div>

            <div className="mt-6 w-full px-6 flex justify-center">
              <div className="w-full max-w-sm">
                {[
                  ['File Registered Under', ui.registeredUnder],
                  ['Diplomatic Mission in', ui.diplomaticMission],
                  ['File Number', ui.trackingNumber],
                  ['File Category', ui.fileCategory],
                  ['File Type', ui.fileType],
                  ['Case Registration Date', ui.registrationDate],
                  ['File Opening Date', ui.openingDate],
                  ['File Status', ui.fileStatus],
                  ['Final Decision Date', ui.finalDecisionDate],
                  ['Outcome', ui.outcome],
                ].map(([k, v], idx) => (
                  <div key={k} className="grid grid-cols-2 gap-2 sm:gap-6 py-2 sm:py-3">
                    <div className="text-white/90 text-left">{k}</div>
                    <div className={`text-left ${
                      k === 'File Status' ? getStatusColorClass(v) : 
                      k === 'Outcome' ? getOutcomeColorClass(v) : 
                      'text-white'
                    }`}>{v || '-'}</div>
                  </div>
                ))}
                
                {ui.notes && (
                  <div className="col-span-2">
                    <div className="text-white/90 text-left mb-2 font-medium">Notes</div>
                    <div className="bg-white/5 rounded p-3 text-white text-sm leading-relaxed whitespace-pre-wrap">
                      {ui.notes}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-0 w-full">
          <div className="px-0 py-8">
            <div className="flex justify-start mb-6 px-6 -mt-8">
              <div className="bg-white text-[#26374a] px-4 py-2 text-lg font-bold uppercase inline-block">
                ADDITIONAL DETAILS
              </div>
            </div>
            <div className="w-full px-6 flex justify-center">
              <div className="w-full max-w-sm">
                {[
                  ['Date of Birth', ui.dateOfBirth],
                  ['National Number | Passport', ui.nationalNumber],
                  ['Nationality', ui.nationality],
                  ].map(([k, v], idx) => (
                    <div key={k} className="grid grid-cols-2 gap-2 sm:gap-6 py-3">
                      <div className="text-gray-800 text-left">{k}</div>
                      <div className="text-gray-900 text-left">{v || '-'}</div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
          <div className="w-full px-6 mt-4 flex items-center justify-center">
            <div className="w-full max-w-sm flex justify-between">
              <button
                className="bg-[#21385b] hover:bg-[#1a2d4a] text-white text-sm sm:text-base px-6 py-2 rounded shadow"
                onClick={() => navigate(`/client/details/${id}`)}
              >
                MORE DETAILS
              </button>
              <button
                className="bg-[#21385b] hover:bg-[#1a2d4a] text-white text-sm sm:text-base px-6 py-2 rounded shadow"
                onClick={() => navigate(`/client/statement/${id}`)}
              >
                CLIENT STATEMENT
              </button>
            </div>
          </div>

          <div className="relative mt-6" style={{ 
            width: '100vw',
            marginLeft: 'calc(-50vw + 50%)',
            marginRight: 'calc(-50vw + 50%)'
          }}>
            <div className="h-3 shadow-lg w-full" style={{
              background: 'linear-gradient(to bottom, #f2f2f2, #bbb, #f2f2f2)',
              boxShadow: '0 3px 6px rgba(200, 200, 200, 0.3), inset 0 1px 0 rgba(230, 230, 230, 0.5)'
            }}></div>
        </div>

        
          {showFamily && (
            <div className="mt-10 w-full px-6">
              <div className="text-[#26374a] font-bold uppercase mb-4"></div>
              {loadingFamily ? (
                <div className="text-gray-600">Loading family members...</div>
              ) : (
                <div className="flex flex-col">
                {family.map((member, memberIndex) => {
                  const memberId = member._id || member.id;
                  const expanded = expandedMemberIds.has(memberId);
                  const toggle = () => {
                    setExpandedMemberIds((prev) => {
                      const next = new Set(prev);
                      if (next.has(memberId)) next.delete(memberId); else next.add(memberId);
                      return next;
                    });
                  };
                  return (
                    <div key={memberId} className="w-full">
                      {memberIndex > 0 && (
                        <div className="relative mb-6" style={{ 
                          width: '100vw',
                          marginLeft: 'calc(-50vw + 50%)',
                          marginRight: 'calc(-50vw + 50%)'
                        }}>
                          <div className="h-3 shadow-lg w-full" style={{
                            background: 'linear-gradient(to bottom, #f2f2f2, #bbb, #f2f2f2)',
                            boxShadow: '0 3px 6px rgba(200, 200, 200, 0.3), inset 0 1px 0 rgba(230, 230, 230, 0.5)'
                          }}></div>
                        </div>
                      )}
                      <div className="flex flex-col items-center gap-6 mb-10">
                      
                        <div className="flex justify-center">
                          {member.photo ? (
                            <img src={member.photo} alt={member.fullName || member.name || 'Member'} className="w-28 md:w-32 h-28 md:h-32 object-cover rounded-sm shadow ring-4 ring-gray-200" style={{ backgroundColor: 'transparent' }} />
                          ) : (
                            <div className="w-28 h-28" style={{ backgroundColor: 'transparent' }} />
                          )}
                        </div>
                  
                        <div className="w-full max-w-md grid grid-cols-2 gap-x-10 gap-y-3">
                          <div className="text-gray-800 text-left">Name</div>
                          <div className="text-gray-900 text-left">{member.fullName || member.name || '-'}</div>
                          <div className="text-gray-800 text-left">Date of Birth</div>
                          <div className="text-gray-900 text-left">{member.dateOfBirth || '-'}</div>
                          <div className="text-gray-800 text-left">National Number | Passport</div>
                          <div className="text-gray-900 text-left">{member.nationalIdOrPassport || member.nationalNumber || '-'}</div>
                          <div className="text-gray-800 text-left">Nationality</div>
                          <div className="text-gray-900 text-left">{member.nationality || '-'}</div>
                          {expanded && (
                            <>
                              <div className="text-gray-800 text-left">Residence</div>
                              <div className="text-gray-900 text-left">{member.residence || '-'}</div>
                              
                              <div className="text-gray-800 text-left">Marital Status</div>
                              <div className="text-gray-900 text-left">{member.maritalStatus || '-'}</div>
                              
                              <div className="text-gray-800 text-left">Family Order</div>
                              <div className="text-gray-900 text-left">{member.familyOrder || '-'}</div>
                              
                              <div className="text-gray-800 text-left">Education Level</div>
                              <div className="text-gray-900 text-left">{member.educationLevel || '-'}</div>
                              
                              <div className="text-gray-800 text-left">Field of Study</div>
                              <div className="text-gray-900 text-left">{member.fieldOfStudy || '-'}</div>
                              
                              <div className="text-gray-800 text-left">Current Job</div>
                              <div className="text-gray-900 text-left">{member.currentJob || '-'}</div>
                              
                              <div className="text-gray-800 text-left">Previous Job</div>
                              <div className="text-gray-900 text-left">{member.previousJob || '-'}</div>
                              
                              <div className="text-gray-800 text-left">Health Status</div>
                              <div className="text-gray-900 text-left">{member.healthStatus || '-'}</div>
                              
                              <div className="text-gray-800 text-left">Religion/Sect</div>
                              <div className="text-gray-900 text-left">{member.religionSect || '-'}</div>
                              
                              <div className="text-gray-800 text-left">Role in File</div>
                              <div className="text-gray-900 text-left">{member.roleInFile || '-'}</div>
                            </>
                          )}
                        </div>
                        <div className="w-full max-w-md flex">
                           <button 
                             onClick={() => navigate(`/client/family-member/${memberId}`)} 
                             className="mt-2 px-4 py-2 bg-[#21385b] hover:bg-[#1a2d4a] text-white rounded shadow"
                           >
                             More Details
                           </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              )}
            </div>
          )}

        <div className="mt-6 bg-[#26374a] text-white w-full px-6 py-4 text-sm leading-relaxed">
          No external party, including the site administrator, can view or modify the content of this page. The information displayed here is retrieved directly from the central system of the Canadian government.
        </div>

        <div className="mt-12 mb-8">
          <Footer />
        </div>
      </div>
    </div>
  );
}

export default ClientMoreDetailes;


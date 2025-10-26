import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../../store/slices/authSlice";
import { toast } from "react-hot-toast";
import { useEffect, useState, useRef } from "react";
import { adminAPI } from "../../services/api";

const ActionButtons = ({ clientId }) => (
  <div className="flex flex-col  sm:flex-row items-center gap-2 sm:gap-4">
    <Link
      to={`/admin/details/${clientId}`}
      className="px-3 sm:px-6 py-1.5 sm:py-2 rounded bg-[#21385b] text-white text-xs sm:text-base text-center max-w-4xl w-full sm:w-auto"
    >
      التفاصيل
    </Link>
    <Link
      to={`/admin/documents/${clientId}`}
      className="px-3 sm:px-6 py-1.5 sm:py-2 rounded bg-[#21385b] text-white text-xs sm:text-base text-center max-w-4xl w-full sm:w-auto"
    >
      الوثائق
    </Link>
    <Link
      to={`/admin/stages/${clientId}`}
      className="px-3 sm:px-6 py-1.5 sm:py-2 rounded bg-[#21385b] text-white text-xs sm:text-base text-center max-w-4xl w-full sm:w-auto"
    >
      المراحل
    </Link>
  </div>
);

const ClientCard = ({ client, onDelete }) => {
  return (
    <div className="border-2 border-black rounded-md p-3 sm:p-5 max-w-3xl mx-auto w-full">
   
      <div className="block sm:hidden">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-16 h-16 rounded overflow-hidden flex-shrink-0" style={{ backgroundColor: 'transparent' }}>
            {client.photo && client.photo.trim() !== '' ? (
              <img 
                src={client.photo} 
                alt={client.fullName || client.fileName || 'Client'}
                className="w-full h-full object-cover"
                style={{ backgroundColor: 'transparent' }}
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
            ) : null}
            <div 
              className={`w-full h-full flex items-center justify-center text-gray-500 text-xs ${client.photo && client.photo.trim() !== '' ? 'hidden' : 'flex'}`}
              style={{ backgroundColor: 'transparent' }}
            >
              {client.photo && client.photo.trim() !== '' ? 'خطأ في الصورة' : 'لا توجد صورة'}
            </div>
          </div>
          <div className="flex-1 text-right">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="font-semibold">{client.fullName || client.fileName || "غير محدد"}</span>
                <span className="text-gray-600">الاسم:</span>
              </div>
              <div className="flex justify-between">
                <span>{client.dateOfBirth || "غير محدد"}</span>
                <span className="text-gray-600">تاريخ الميلاد:</span>
              </div>
              <div className="flex justify-between">
                <span>{client.nationalIdOrPassport || "غير محدد"}</span>
                <span className="text-gray-600">رقم الهوية/جواز السفر:</span>
              </div>
              <div className="flex justify-between">
                <span>{client.fileCategory || "غير محدد"}</span>
                <span className="text-gray-600">الفئة:</span>
              </div>
              <div className="flex justify-between">
                <span>{client.trackingNumber || "غير محدد"}</span>
                <span className="text-gray-600">رقم التتبع:</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="space-y-2">
          <button 
            onClick={() => onDelete(client._id)}
            className="max-w-4xl w-full px-3 py-1.5 rounded bg-red-600 text-white hover:bg-red-700 transition-colors text-xs text-center"
          >
            حذف 
          </button>
          <ActionButtons clientId={client._id} />
        </div>
      </div>

   
      <div className="hidden sm:block">
        <div className="grid grid-cols-12 gap-2 sm:gap-4 items-center">
          <div className="col-span-12 sm:col-span-2">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded overflow-hidden mx-auto sm:mx-0" style={{ backgroundColor: 'transparent' }}>
              {client.photo && client.photo.trim() !== '' ? (
                <img 
                  src={client.photo} 
                  alt={client.fullName || client.fileName || 'Client'}
                  className="w-full h-full object-cover"
                  style={{ backgroundColor: 'transparent' }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div 
                className={`w-full h-full flex items-center justify-center text-gray-500 text-xs ${client.photo && client.photo.trim() !== '' ? 'hidden' : 'flex'}`}
                style={{ backgroundColor: 'transparent' }}
              >
                {client.photo && client.photo.trim() !== '' ? 'خطأ في الصورة' : 'لا توجد صورة'}
              </div>
            </div>
          </div>
          <div className="col-span-12 sm:col-span-6 text-center">
            <div className="space-y-1">
              <div className="text-base sm:text-lg font-semibold">{client.fullName || client.fileName || "غير محدد"}</div>
              <div className="text-sm sm:text-base">{client.dateOfBirth || "غير محدد"}</div>
              <div className="text-sm sm:text-base">{client.nationalIdOrPassport || "غير محدد"}</div>
              <div className="text-sm sm:text-base">{client.fileCategory || "غير محدد"}</div>
              <div className="text-sm sm:text-base">{client.trackingNumber || "غير محدد"}</div>
            </div>
          </div>
          <div className="col-span-12 sm:col-span-4">
            <div className="text-right space-y-1">
              <div className="text-sm sm:text-base">الاسم</div>
              <div className="text-sm sm:text-base">تاريخ الميلاد</div>
              <div className="text-sm sm:text-base">رقم الهوية/جواز السفر</div>
              <div className="text-sm sm:text-base">الفئة</div>
              <div className="text-sm sm:text-base">رقم التتبع</div>
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0">
          <button 
            onClick={() => onDelete(client._id)}
            className="px-4 sm:px-6 py-2 rounded bg-red-600 text-white hover:bg-red-700 transition-colors text-sm sm:text-base w-full sm:w-auto"
          >
            حذف
          </button>
          <ActionButtons clientId={client._id} />
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const currentPageRef = useRef(1);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalClients: 0,
    hasNextPage: false,
    hasPrevPage: false,
    limit: 10
  });

  useEffect(() => {
    loadClients();
    
    const interval = setInterval(() => {
      loadClients(true, currentPageRef.current);
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const loadClients = async (isAutoRefresh = false, page = 1) => {
    try {
      if (!isAutoRefresh) {
        setLoading(true);
      }
      setError("");
      
     
      currentPageRef.current = page;
      
      const response = await adminAPI.getClients({ page });

      if (response.data && response.data.clients) {
      
        setClients(response.data.clients);
        setPagination(response.data.pagination);
      } else {
        
        const clientsData = response.data || response;
        setClients(clientsData);
      }
    } catch (err) {
      setError("حدث خطأ أثناء تحميل العملاء");
      toast.error("حدث خطأ أثناء تحميل العملاء");
    } finally {
      if (!isAutoRefresh) {
        setLoading(false);
      }
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      loadClients(false, newPage);
    }
  };

  const handleDeleteClient = async (clientId) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا العميل؟")) {
      return;
    }

    try {
      await adminAPI.deleteClient(clientId);
      toast.success("تم حذف العميل بنجاح");
      loadClients(true, currentPageRef.current); 
    } catch (err) {

      toast.error("حدث خطأ أثناء حذف العميل");
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    toast.success("تم تسجيل الخروج بنجاح");
    navigate("/logout");
  };

  return (
    <div className="min-h-screen px-2 sm:px-4 md:px-8 py-4 sm:py-8 pr-2 sm:pr-10">
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
        <div className="flex gap-2">
          <button 
            onClick={handleLogout}
            className="px-4 sm:px-6 py-2 rounded bg-red-600 text-white hover:bg-red-700 transition-colors text-sm sm:text-base"
          >
            تسجيل خروج
          </button>
        </div>
        <div className="flex flex-col gap-2 items-end">
          <Link
            to="/admin/add-client"
            className="px-4 sm:px-6 py-2 rounded bg-[#21385b] text-white text-sm sm:text-base"
          >
            اضافة عميل
          </Link>
        </div>
      </div>
      <div className="space-y-8">
        {loading ? (
          <div className="text-center py-8">
            <div className="text-lg">جارٍ تحميل العملاء...</div>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <div className="text-red-600 text-lg">{error}</div>
            <button 
              onClick={loadClients}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : clients.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-lg text-gray-600">لا يوجد عملاء</div>
          </div>
        ) : (
          clients.map((client) => (
            <ClientCard 
              key={client._id} 
              client={client} 
              onDelete={handleDeleteClient}
            />
          ))
        )}
      </div>

    
      {!loading && !error && pagination.totalPages > 1 && (
        <div className="flex flex-col items-center mt-8 space-y-4" dir="rtl">
       
          <div className="flex items-center justify-center space-x-reverse space-x-2">
            <button
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={!pagination.hasPrevPage}
              className={`px-2 py-1 text-lg font-medium transition-all duration-200 ${
                pagination.hasPrevPage
                  ? 'text-gray-700 hover:text-[#21385b]'
                  : 'text-gray-300 cursor-not-allowed'
              }`}
            >
              «
            </button>
            
            <div className="flex items-center space-x-reverse space-x-1">
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`px-2 py-1 text-sm font-medium transition-all duration-200 ${
                    page === pagination.currentPage
                      ? 'text-[#21385b] font-bold'
                      : 'text-gray-600 hover:text-[#21385b]'
                  }`}
                >
                  {page.toLocaleString('ar-EG')}
                </button>
              ))}
            </div>
            
            <button
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={!pagination.hasNextPage}
              className={`px-2 py-1 text-lg font-medium transition-all duration-200 ${
                pagination.hasNextPage
                  ? 'text-gray-700 hover:text-[#21385b]'
                  : 'text-gray-300 cursor-not-allowed'
              }`}
            >
              »
            </button>
          </div>

        
          <div className="text-center">
            <div className="text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-lg">
              عرض <span className="font-semibold text-[#21385b]">{clients.length.toLocaleString('ar-EG')}</span> من أصل <span className="font-semibold text-[#21385b]">{pagination.totalClients.toLocaleString('ar-EG')}</span> عميل
            </div>
            <div className="text-xs text-gray-500 mt-1">
              الصفحة {pagination.currentPage.toLocaleString('ar-EG')} من {pagination.totalPages.toLocaleString('ar-EG')}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
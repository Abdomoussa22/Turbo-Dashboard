
// "use client";

// import { useState } from "react";
// import AdminGate from "@/components/admin/AdminGate";
// import AdminSidebar from "@/components/admin/AdminSidebar";
// import AdminTopbar from "@/components/admin/AdminTopbar";

// export default function AdminDashboardLayout({ children }) {
//   const [sidebarOpen, setSidebarOpen] = useState(false);

//   return (
//     <AdminGate>
//       <div className="min-h-screen bg-main">
//         <div className="flex">
//           {/* Desktop sidebar */}
//           <div className="hidden lg:block">
//             <AdminSidebar />
//           </div>

//           {/* Mobile drawer */}
//           {sidebarOpen && (
//             <div className="fixed inset-0 z-50 lg:hidden">
//               <div
//                 className="absolute inset-0 bg-black/50"
//                 onClick={() => setSidebarOpen(false)}
//               />
//               <div className="absolute top-0 bottom-0 start-0 w-72">
//                 <AdminSidebar onNavigate={() => setSidebarOpen(false)} />
//               </div>
//             </div>
//           )}

//           <div className="flex-1 min-w-0">
//             <AdminTopbar onMenuClick={() => setSidebarOpen(true)} />

//             <div className="admin-content p-4 sm:p-6">
//               <div className="mx-auto w-full max-w-6xl">{children}</div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </AdminGate>
//   );
// }


"use client";

import {useEffect, useState} from "react";
import AdminGate from "@/components/admin/AdminGate";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTopbar from "@/components/admin/AdminTopbar";

export default function AdminDashboardLayout({children}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // lock body scroll when drawer open
  useEffect(() => {
    if (!sidebarOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sidebarOpen]);

  return (
    <AdminGate>
      <div className="min-h-screen bg-main">
        <div className="flex">
          {/* Desktop sidebar */}
          <div className="hidden lg:block">
            <AdminSidebar />
          </div>

          {/* Mobile drawer */}
          {sidebarOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div
                className="absolute inset-0 bg-black/50"
                onClick={() => setSidebarOpen(false)}
              />
              <div className="absolute top-0 bottom-0 start-0 w-72">
                <AdminSidebar
                  isDrawer
                  onClose={() => setSidebarOpen(false)}
                  onNavigate={() => setSidebarOpen(false)}
                />
              </div>
            </div>
          )}

          <div className="flex-1 min-w-0">
            <AdminTopbar onMenuClick={() => setSidebarOpen(true)} />

            <div className="admin-content p-4 sm:p-6">
              <div className="mx-auto w-full max-w-6xl">
                {children}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminGate>
  );
}
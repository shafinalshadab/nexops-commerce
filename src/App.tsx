import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext.js';
import { Header } from './components/Header.js';
import { Sidebar } from './components/Sidebar.js';
import { CommandPalette } from './components/CommandPalette.js';
import { ToastContainer } from './components/ToastContainer.js';
import { ProductDetailDrawer } from './components/drawers/ProductDetailDrawer.js';
import { OrderDetailDrawer } from './components/drawers/OrderDetailDrawer.js';
import { ProductFormModal } from './components/modals/ProductFormModal.js';
import { CreateOrderModal } from './components/modals/CreateOrderModal.js';

import { DashboardView } from './components/views/DashboardView.js';
import { ProductsView } from './components/views/ProductsView.js';
import { InventoryView } from './components/views/InventoryView.js';
import { OrdersView } from './components/views/OrdersView.js';
import { ResellersView } from './components/views/ResellersView.js';
import { CustomersView } from './components/views/CustomersView.js';
import { ImportExportView } from './components/views/ImportExportView.js';
import { AssetManagerView } from './components/views/AssetManagerView.js';
import { AnalyticsView } from './components/views/AnalyticsView.js';
import { AuditLogsView } from './components/views/AuditLogsView.js';
import { SettingsView } from './components/views/SettingsView.js';
import { Product } from './types.js';
import { Menu } from 'lucide-react';

const AppContent: React.FC = () => {
  const { activeTab, currentUser } = useApp();

  const [isSidebarOpenMobile, setIsSidebarOpenMobile] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

  const handleOpenProductModal = (product?: Product) => {
    setProductToEdit(product || null);
    setIsProductModalOpen(true);
  };

  const handleOpenOrderModal = () => {
    setIsOrderModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-slate-200 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar
        isOpenMobile={isSidebarOpenMobile}
        onCloseMobile={() => setIsSidebarOpenMobile(false)}
      />

      {/* Main Content Area (Offset by lg:pl-64 for sidebar) */}
      <div className="lg:pl-64 flex-1 flex flex-col min-w-0 bg-[#0a0a0a]">
        {/* Top App Header */}
        <div className="sticky top-0 z-30 flex items-center bg-[#0a0a0a]/90 backdrop-blur-md border-b border-slate-800">
          <button
            onClick={() => setIsSidebarOpenMobile(true)}
            className="lg:hidden p-3 text-slate-400 hover:text-white cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <Header
              onOpenProductModal={() => handleOpenProductModal()}
              onOpenOrderModal={handleOpenOrderModal}
            />
          </div>
        </div>

        {/* View Page Container */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto animate-in fade-in duration-200">
          {activeTab === 'dashboard' && (
            <DashboardView
              onOpenProductModal={() => handleOpenProductModal()}
              onOpenOrderModal={handleOpenOrderModal}
            />
          )}

          {activeTab === 'products' && (
            <ProductsView
              onOpenProductModal={() => handleOpenProductModal()}
              onEditProduct={p => handleOpenProductModal(p)}
              onOpenOrderModal={handleOpenOrderModal}
            />
          )}

          {activeTab === 'inventory' && <InventoryView />}

          {activeTab === 'orders' && (
            <OrdersView onOpenOrderModal={handleOpenOrderModal} />
          )}

          {activeTab === 'resellers' && <ResellersView />}

          {activeTab === 'customers' && <CustomersView />}

          {activeTab === 'import-export' && <ImportExportView />}

          {activeTab === 'assets' && <AssetManagerView />}

          {activeTab === 'analytics' && <AnalyticsView />}

          {activeTab === 'audit-logs' && <AuditLogsView />}

          {activeTab === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Drawers & Modals */}
      <ProductDetailDrawer />
      <OrderDetailDrawer />

      <ProductFormModal
        isOpen={isProductModalOpen}
        onClose={() => {
          setIsProductModalOpen(false);
          setProductToEdit(null);
        }}
        productToEdit={productToEdit}
      />

      <CreateOrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
      />

      {/* Global Interactive Overlays */}
      <CommandPalette />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

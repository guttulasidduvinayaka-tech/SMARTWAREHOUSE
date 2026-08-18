import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { WarehouseProvider, useWarehouse } from './context/WarehouseContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { CreateOrderModal } from './components/orders/CreateOrderModal';

// Pages
import { DashboardPage } from './pages/DashboardPage';
import { OrdersPage } from './pages/OrdersPage';
import { InventoryPage } from './pages/InventoryPage';
import { AllocationPage } from './pages/AllocationPage';
import { PickingPage } from './pages/PickingPage';
import { PackingPage } from './pages/PackingPage';
import { QualityPage } from './pages/QualityPage';
import { DispatchPage } from './pages/DispatchPage';
import { ExceptionsPage } from './pages/ExceptionsPage';
import { ProductsPage } from './pages/ProductsPage';
import { BarcodeScannerPage } from './pages/BarcodeScannerPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SimulationPage } from './pages/SimulationPage';
import { SettingsPage } from './pages/SettingsPage';

function AppContent() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isCreateOrderOpen, openCreateOrderModal, closeCreateOrderModal, initialOrderDraftItems } = useWarehouse();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 font-sans antialiased selection:bg-blue-600 selection:text-white">
      {/* Collapsible Sidebar for Desktop & Mobile Overlay */}
      <Sidebar
        mobileOpen={mobileMenuOpen}
        setMobileOpen={setMobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Layout Container */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Header
          setMobileOpen={setMobileMenuOpen}
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
          onOpenCreateOrder={() => openCreateOrderModal()}
        />

        {/* Scrollable Page Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/allocation" element={<AllocationPage />} />
              <Route path="/picking" element={<PickingPage />} />
              <Route path="/packing" element={<PackingPage />} />
              <Route path="/quality" element={<QualityPage />} />
              <Route path="/dispatch" element={<DispatchPage />} />
              <Route path="/exceptions" element={<ExceptionsPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/scanner" element={<BarcodeScannerPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/simulation" element={<SimulationPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </main>
      </div>

      {/* Global Create Order Modal */}
      <CreateOrderModal
        isOpen={isCreateOrderOpen}
        onClose={closeCreateOrderModal}
        initialItems={initialOrderDraftItems}
      />
    </div>
  );
}

export default function App() {
  return (
    <WarehouseProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </WarehouseProvider>
  );
}

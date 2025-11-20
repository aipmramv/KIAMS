import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import AssetList from './pages/AssetList';
import AssetForm from './pages/AssetForm';

import Admin from './pages/Admin';
import UserManagement from './pages/admin/UserManagement';
import Classification from './pages/admin/Classification';
import Location from './pages/admin/Location';
import Department from './pages/admin/Department';
import Coordinator from './pages/admin/Coordinator';
import MovementType from './pages/admin/MovementType';
import ReasonCode from './pages/admin/ReasonCode';
import StatusManagement from './pages/admin/StatusManagement';
import Condition from './pages/admin/Condition';
import AuditPlan from './pages/admin/AuditPlan';
import NotificationRule from './pages/admin/NotificationRule';

import Transactions from './pages/Transactions';

import AssetRequest from './pages/transactions/AssetRequest';
import AssetTransfer from './pages/transactions/AssetTransfer';
import CheckInOut from './pages/transactions/CheckInOut';
import Verification from './pages/transactions/Verification';
import ScrapDisposal from './pages/transactions/ScrapDisposal';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="assets" element={<AssetList />} />
          <Route path="assets/new" element={<AssetForm />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="reports" element={<div className="p-6">Reports Page</div>} />
          <Route path="admin" element={<Admin />} />
          <Route path="admin/users" element={<UserManagement />} />
          <Route path="admin/classification" element={<Classification />} />
          <Route path="admin/location" element={<Location />} />
          <Route path="admin/department" element={<Department />} />
          <Route path="admin/coordinator" element={<Coordinator />} />
          <Route path="admin/movement-type" element={<MovementType />} />
          <Route path="admin/reason-code" element={<ReasonCode />} />
          <Route path="admin/status" element={<StatusManagement />} />
          <Route path="admin/condition" element={<Condition />} />
          <Route path="admin/audit-plan" element={<AuditPlan />} />
          <Route path="admin/notification-rule" element={<NotificationRule />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="transactions/asset-request" element={<AssetRequest />} />
          <Route path="transactions/transfer" element={<AssetTransfer />} />
          <Route path="transactions/check-in-out" element={<CheckInOut />} />
          <Route path="transactions/verification" element={<Verification />} />
          <Route path="transactions/disposal" element={<ScrapDisposal />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;

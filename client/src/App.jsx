import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import AssetList from './pages/AssetList';
import AssetForm from './pages/AssetForm';
import Reports from './pages/Reports';

// New Report Pages
import AssetInventoryReport from './pages/reports/AssetInventoryReport';
import AssetLifecycleReport from './pages/reports/AssetLifecycleReport';
import TransactionHistoryReport from './pages/reports/TransactionHistoryReport';
import LocationUtilizationReport from './pages/reports/LocationUtilizationReport';
import UserActivityReport from './pages/reports/UserActivityReport';

import Admin from './pages/Admin';
import UserManagement from './pages/admin/UserManagement';
import Classification from './pages/admin/Classification';
import Condition from './pages/admin/Condition';
import Location from './pages/admin/Location';
import Department from './pages/admin/Department';
import Coordinator from './pages/admin/Coordinator';
import MovementType from './pages/admin/MovementType';
import ReasonCode from './pages/admin/ReasonCode';
import StatusManagement from './pages/admin/StatusManagement';
import Masters from './pages/admin/Masters';
import AuditPlan from './pages/admin/AuditPlan';
import NotificationRule from './pages/admin/NotificationRule';

import Transactions from './pages/Transactions';
import AssetRequest from './pages/transactions/AssetRequest';
import AssetTransfer from './pages/transactions/AssetTransfer';
import CheckInOut from './pages/transactions/CheckInOut';
import Verification from './pages/transactions/Verification';
import ScrapDisposal from './pages/transactions/ScrapDisposal';

// Transaction Forms
import AssetRequestForm from './pages/transactions/forms/AssetRequestForm';
import AssetTransferForm from './pages/transactions/forms/AssetTransferForm';
import CheckOutForm from './pages/transactions/forms/CheckOutForm';
import ReturnForm from './pages/transactions/forms/ReturnForm';
import VerificationForm from './pages/transactions/forms/VerificationForm';
import ScrapDisposalForm from './pages/transactions/forms/ScrapDisposalForm';

// Verification Plans
import PlanList from './pages/verification/PlanList';
import CreatePlan from './pages/verification/CreatePlan';
import PlanDetails from './pages/verification/PlanDetails';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="assets" element={<AssetList />} />
          <Route path="assets/new" element={<AssetForm />} />
          <Route path="assets/:id" element={<AssetForm />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="reports" element={<Reports />} />
          {/* New detailed report routes */}
          <Route path="reports/assets" element={<AssetInventoryReport />} />
          <Route path="reports/lifecycle" element={<AssetLifecycleReport />} />
          <Route path="reports/transactions" element={<TransactionHistoryReport />} />
          <Route path="reports/locations" element={<LocationUtilizationReport />} />
          <Route path="reports/user-activity" element={<UserActivityReport />} />
          <Route path="admin" element={<Admin />} />
          <Route path="admin/users" element={<UserManagement />} />
          <Route path="admin/classification" element={<Classification />} />
          <Route path="admin/condition" element={<Condition />} />
          <Route path="admin/location" element={<Location />} />
          <Route path="admin/department" element={<Department />} />
          <Route path="admin/coordinator" element={<Coordinator />} />
          <Route path="admin/movement-type" element={<MovementType />} />
          <Route path="admin/reason-code" element={<ReasonCode />} />
          <Route path="admin/status" element={<StatusManagement />} />
          <Route path="admin/masters" element={<Masters />} />
          <Route path="admin/audit-plan" element={<AuditPlan />} />
          <Route path="admin/notification-rule" element={<NotificationRule />} />
          {/* Transaction Forms */}
          <Route path="transactions/asset-request" element={<AssetRequest />} />
          <Route path="transactions/asset-request/new" element={<AssetRequestForm />} />
          <Route path="transactions/transfer" element={<AssetTransfer />} />
          <Route path="transactions/transfer/new" element={<AssetTransferForm />} />
          <Route path="transactions/check-in-out" element={<CheckInOut />} />
          <Route path="transactions/check-in-out/new" element={<CheckOutForm />} />
          <Route path="transactions/check-in-out/return/:id" element={<ReturnForm />} />
          <Route path="transactions/verification" element={<Verification />} />
          <Route path="transactions/verification/new" element={<VerificationForm />} />
          <Route path="transactions/disposal" element={<ScrapDisposal />} />
          <Route path="transactions/disposal/new" element={<ScrapDisposalForm />} />
          {/* Verification Plans */}
          <Route path="verification" element={<PlanList />} />
          <Route path="verification/create" element={<CreatePlan />} />
          <Route path="verification/:id" element={<PlanDetails />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;

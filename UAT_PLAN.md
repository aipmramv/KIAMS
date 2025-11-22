# User Acceptance Testing (UAT) Plan - KTI Asset Management System

## 1. Introduction
This document outlines the User Acceptance Testing (UAT) plan for the KTI Asset Management System (AMS). The goal is to verify that the system meets the business requirements and is stable for deployment.

## 2. Test Environment
- **URL**: http://localhost:5173 (Frontend), http://localhost:5000 (Backend)
- **Database**: MongoDB (ams)
- **Browser**: Chrome / Edge / Firefox

## 3. User Roles & Credentials
| Role | Username (Email) | Password | Permissions |
|---|---|---|---|
| **Admin** | `admin@kiams.com` | `admin123` | Full access to all modules, including User Management and Master Data. |
| **SPOC** | `spoc@kiams.com`* | `spoc123` | Manage assets, approve requests, view reports. No access to Admin settings. |
| **User** | `user@kiams.com`* | `user123` | View assets, raise requests, view own profile. |

*Note: Create these users in the Admin > User Management section if they do not exist.*

## 4. Test Scenarios

### 4.1. Authentication & Security
| ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| AUTH-01 | Admin Login | Login with Admin credentials. | Successful login, redirected to Dashboard. Admin menu visible. | |
| AUTH-02 | User Login | Login with User credentials. | Successful login. Admin menu **HIDDEN**. | |
| AUTH-03 | Logout | Click Logout button. | Redirected to Login page. Token cleared. | |
| AUTH-04 | Unauthorized Access | Try to access `/admin/users` as a non-admin user via URL. | Redirected to Login or Access Denied message. | |

### 4.2. Asset Management
| ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| ASSET-01 | Create Asset | Go to Assets > Add New Asset. Fill form and Save. | Asset created successfully. Redirected to Asset List. | |
| ASSET-02 | View Asset | Click "View/Edit" on an asset. | Asset details form opens with data pre-filled. | |
| ASSET-03 | Edit Asset | Change a field (e.g., Location) and Save. | Asset updated successfully. Changes reflected in list. | |
| ASSET-04 | Search/Filter | Use search bar or dropdown filters. | List updates to show matching assets. | |

### 4.3. Transactions
| ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| TRANS-01 | Asset Request | Go to Transactions > Asset Request > New. Submit request. | Request created. Status: Pending. | |
| TRANS-02 | Approve Request | (As Admin/SPOC) Open Request, change status to "Approved". | Request status updates. **Asset status updates to "In Use"**. | |
| TRANS-03 | Check-Out | Go to Check-In/Out > New. Select Asset & User. Save. | Transaction recorded. Asset status should update (backend logic pending for full automation). | |

### 4.4. Reports
| ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| RPT-01 | View Reports | Go to Reports > Asset Reports. | Charts (Asset Status, Dept Distribution) are displayed. | |

### 4.5. Administration (Admin Only)
| ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| ADM-01 | User Management | Create a new user. | User created. Can login with new credentials. | |
| ADM-02 | Master Data | Go to Masters > Locations. Add a new location. | Location added. Available in Asset Form dropdown. | |

## 5. Bug Reporting
Please report any issues found during testing with the following details:
- Scenario ID
- Steps to Reproduce
- Actual Result
- Screenshot (if possible)

## 6. Sign-off
**Tested By:** ____________________
**Date:** ____________________
**Result:** [ ] Pass  [ ] Fail

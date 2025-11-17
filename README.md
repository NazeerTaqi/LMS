# Learning Management System (LMS)
## 21 CFR Part 11, Annex 11, and GAMP 5 Compliant

A fully functional Learning Management System built with pure HTML5, CSS3, Bootstrap 5, and Vanilla JavaScript (ES6). This system is designed for pharmaceutical and regulated industries requiring compliance with FDA regulations.

---

## 🎯 Project Overview

This LMS provides comprehensive training management capabilities with full regulatory compliance features including:
- **21 CFR Part 11 Compliance**: Electronic records and signatures
- **Annex 11 Compliance**: Computerized systems validation
- **GAMP 5 Compliance**: Good Automated Manufacturing Practice

---

## 📁 Project Structure

```
LMS project/
├── index.html                 # Landing page
├── css/
│   └── style.css             # Main stylesheet with glassmorphism design
├── js/
│   ├── utils.js             # Core utilities (Storage, AuditTrail, E-Signature, etc.)
│   └── navigation.js        # Navigation sidebar component
└── pages/
    ├── login.html            # Login page with password policy
    ├── password-change.html  # First-time password change
    ├── dashboard.html        # Main dashboard with charts
    ├── admin.html            # Admin module
    ├── admin.js              # Admin module JavaScript
    ├── induction.html         # Induction program
    ├── job-description.html  # Job Description & TNI
    ├── courses.html          # Course management
    ├── question-bank.html    # Question bank
    ├── assessments.html      # Assessment module
    ├── training.html         # Training management
    ├── qualifications.html   # Trainer & Employee qualification
    ├── certificates.html     # Certificate management
    ├── audit-trail.html      # Audit trail viewer
    ├── reports.html          # Reports & analytics
    └── backup.html           # Backup & restore
```

---

## ✨ Core Modules

### 1. **Admin Module** ✅
- User creation and management
- Bulk user import (CSV)
- Password reset functionality
- Role-based access control (RBAC)
- Master data management:
  - Departments
  - Job Roles
  - Training Types
  - Training Frequencies
- Password policy enforcement
- First-time login password change

### 2. **Induction Program** ✅
- Upload induction materials (PDF, PPT, Videos)
- Support for system and non-system users
- Trainer & trainee acknowledgements
- Document viewer in modal/popup
- Assignment tracking

### 3. **Job Description & TNI** ✅
- Create Job Descriptions per user
- Revision control with version increment
- Mass upload facility
- Training Need Identification (TNI)

### 4. **Course Module** ✅
- Create courses with:
  - Title and description
  - Training type selection
  - Training material upload
  - Trainer assignment
  - Applicable job roles
- Course management and editing

### 5. **Question Bank & Assessment** ✅
- Multiple choice questions
- Difficulty levels (Easy, Medium, Hard)
- Randomized question paper generation
- Assessment results with marks & pass/fail
- Timer-based assessments
- Auto result calculation

### 6. **Training Management** ✅
Supports all training modes:
- **Self-reading** (with timer + pause)
- **Video-based learning**
- **Virtual training**
- **On-the-job training**
- **Classroom training**
- **Paper-based assessment** (for non-system users)

Features:
- Auto-certificate generation
- Offline training support
- Training frequency validation
- Duplicate session prevention

### 7. **Trainer & Employee Qualification** ✅
- Trainer certification (valid for 3 years)
- Requalification workflow
- Employee certification & versioning
- Authorization workflow

### 8. **Certificates** ✅
- Auto-generate PDF-style certificates (HTML template)
- Store & track certificates
- Validity checks
- Re-fresher training triggers

### 9. **Audit Trail Module** ✅ (Mandatory for compliance)
Captures:
- Who performed action
- Timestamp
- Original value + new value
- Reason for change
- **Non-editable, non-deletable**
- Export functionality

### 10. **Electronic Records & Signature Support** ✅
- Username/password re-entry for e-sign
- Captures:
  - Name
  - Role
  - Reason for approval
  - Timestamp

### 11. **Reports & Dashboard** ✅
Reports:
- Training overdue list
- Training status (completed, pending, upcoming)
- Assessment score trend charts
- Printable, non-editable reports
- Interactive charts (Chart.js)

Dashboard:
- Cards displaying:
  - Pending Trainings
  - Completed Trainings
  - Overdue Trainings
  - Certificates issued
  - Trainer Qualification status

### 12. **Backup, Restore & Archival** ✅
- Generate Backup (Full/Incremental)
- Restore Data from backup
- Archival listing UI
- Archive records by age/type

---

## 🎨 UI/UX Features

- **Bootstrap 5** with modern design
- **Glassmorphism cards** for elegant UI
- **Dashboard-style layouts**
- **Side navigation bar** (collapsible)
- **Mobile-friendly responsive** design
- **Animated progress bars**
- **Modals** for forms
- **Toast notifications** for alerts
- **Badges & icons** (Bootstrap Icons)
- **Dropdown filters**
- **Color scheme**: Primary #0d6efd, clean blue/white pharma-standard theme

---

## 🔐 Security & Compliance Features

### Password Policy
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character
- Cannot reuse last 5 passwords
- First-time login password change enforced

### Access Control
- Role-based access control (RBAC)
- Account lockout after 5 failed attempts
- Secure login with session management
- Unique employee ID per user

### Data Integrity
- Audit trail for all actions
- No deletion of records (only archival)
- Electronic signatures for critical operations
- Approval workflows
- Version control for documents

---

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Edge, Safari)
- No server required - runs entirely in browser using LocalStorage

### Installation
1. Clone or download the project
2. Open `index.html` in a web browser
3. Default login credentials:
   - **Username**: `admin`
   - **Password**: `Admin@123`
   - (You will be prompted to change password on first login)

### Usage
1. Login with default credentials
2. Change password on first login
3. Navigate through modules using the sidebar
4. All data is stored in browser LocalStorage

---

## 📊 Data Storage

The system uses **LocalStorage** for data persistence:
- `lms_users` - User accounts
- `lms_courses` - Training courses
- `lms_trainings` - Training sessions
- `lms_assessments` - Assessment records
- `lms_questionBank` - Question bank
- `lms_certificates` - Certificates
- `lms_auditTrail` - Audit logs
- `lms_jobDescriptions` - Job descriptions
- `lms_inductions` - Induction materials
- `lms_trainerQualifications` - Trainer certifications
- `lms_employeeQualifications` - Employee qualifications
- `lms_masterData` - Master data (departments, roles, etc.)

---

## 🔧 Key Functions

### Storage Management (`js/utils.js`)
- `Storage.init()` - Initialize data structures
- `Storage.getUsers()` - Get all users
- `Storage.saveUser(user)` - Save user
- `Storage.getMasterData()` - Get master data

### Audit Trail (`js/utils.js`)
- `AuditTrail.log(action, details)` - Log an action
- `AuditTrail.getLogs(filters)` - Get filtered logs

### Electronic Signature (`js/utils.js`)
- `ESignature.requestSignature(action, reason)` - Request e-signature

### Password Policy (`js/utils.js`)
- `PasswordPolicy.validate(password, history)` - Validate password
- `PasswordPolicy.checkFirstTimeLogin(user)` - Check first login

---

## 📝 Workflows

### User Login & Password Policy
1. User enters credentials
2. System checks password policy
3. First-time login → force password change
4. Password complexity validation
5. History check (no reuse)

### Admin Operations
1. Create user → Approve → Activate
2. Manage training types, job roles, departments
3. Approval workflow with e-sign

### Training Workflow
1. Trainer creates training session
2. System shows applicable users
3. Start training → show materials
4. Assessment (if applicable)
5. Pass/fail logic
6. Certificate auto-generation
7. Audit trail updated

### Assessment Workflow
1. Select question bank
2. Random selection of questions
3. Timer countdown
4. Auto result calculation
5. Store score & percentage

---

## 🎯 Compliance Checklist

- ✅ Role-based access control
- ✅ Audit trail (non-editable)
- ✅ No deletion of records
- ✅ Data integrity controls
- ✅ Secure login with lockout
- ✅ Unique employee ID per user
- ✅ Electronic signatures
- ✅ Password policy enforcement
- ✅ Approval workflows
- ✅ Version control
- ✅ Document management
- ✅ Training frequency validation

---

## 🛠️ Technology Stack

- **HTML5** - Structure
- **CSS3** - Styling with custom properties
- **Bootstrap 5.3.0** - UI framework
- **Bootstrap Icons** - Icon library
- **Vanilla JavaScript (ES6)** - Logic
- **Chart.js 4.4.0** - Charts and graphs
- **LocalStorage** - Data persistence

---

## 📱 Browser Compatibility

- Chrome (latest)
- Firefox (latest)
- Edge (latest)
- Safari (latest)

---

## 🔄 Future Enhancements

- Backend API integration
- Database connectivity
- File upload to server
- Email notifications
- Advanced reporting
- Mobile app
- Multi-language support

---

## 📄 License

This project is designed for pharmaceutical and regulated industry use. Ensure compliance with your organization's IT policies before deployment.

---

## 👥 Support

For issues or questions, refer to the URS (User Requirements Specification) document or contact your system administrator.

---

## 🎉 Features Summary

- ✅ 12 Core Modules Implemented
- ✅ 21 CFR Part 11 Compliant
- ✅ Modern, Responsive UI
- ✅ Complete Audit Trail
- ✅ Electronic Signatures
- ✅ Role-Based Access Control
- ✅ Comprehensive Reporting
- ✅ Certificate Generation
- ✅ Training Management (All Modes)
- ✅ Assessment System
- ✅ Backup & Restore

---

**Built with ❤️ for Pharmaceutical Industry Compliance**

#   L M S  
 
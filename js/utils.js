/**
 * LMS Utility Functions
 * Common functions for audit trail, validation, localStorage, etc.
 */

// ============================================
// LocalStorage Management
// ============================================

const Storage = {
    // Initialize default data structure
    init() {
        if (!localStorage.getItem('lms_users')) {
            localStorage.setItem('lms_users', JSON.stringify([]));
        }
        if (!localStorage.getItem('lms_courses')) {
            localStorage.setItem('lms_courses', JSON.stringify([]));
        }
        if (!localStorage.getItem('lms_trainings')) {
            localStorage.setItem('lms_trainings', JSON.stringify([]));
        }
        if (!localStorage.getItem('lms_assessments')) {
            localStorage.setItem('lms_assessments', JSON.stringify([]));
        }
        if (!localStorage.getItem('lms_questionBank')) {
            localStorage.setItem('lms_questionBank', JSON.stringify([]));
        }
        if (!localStorage.getItem('lms_certificates')) {
            localStorage.setItem('lms_certificates', JSON.stringify([]));
        }
        if (!localStorage.getItem('lms_auditTrail')) {
            localStorage.setItem('lms_auditTrail', JSON.stringify([]));
        }
        if (!localStorage.getItem('lms_jobDescriptions')) {
            localStorage.setItem('lms_jobDescriptions', JSON.stringify([]));
        }
        if (!localStorage.getItem('lms_inductions')) {
            localStorage.setItem('lms_inductions', JSON.stringify([]));
        }
        if (!localStorage.getItem('lms_trainerQualifications')) {
            localStorage.setItem('lms_trainerQualifications', JSON.stringify([]));
        }
        if (!localStorage.getItem('lms_masterData')) {
            localStorage.setItem('lms_masterData', JSON.stringify({
                departments: [],
                jobRoles: [],
                trainingTypes: [],
                trainingFrequencies: []
            }));
        }
    },

    // Generic get/set methods
    get(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    },

    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },

    // User management
    getUsers() {
        return this.get('lms_users') || [];
    },

    saveUser(user) {
        const users = this.getUsers();
        const existingIndex = users.findIndex(u => u.id === user.id || u.employeeId === user.employeeId);
        if (existingIndex >= 0) {
            users[existingIndex] = user;
        } else {
            users.push(user);
        }
        this.set('lms_users', users);
    },

    getUserById(id) {
        return this.getUsers().find(u => u.id === id);
    },

    getUserByEmployeeId(employeeId) {
        return this.getUsers().find(u => u.employeeId === employeeId);
    },

    // Master data
    getMasterData() {
        return this.get('lms_masterData') || {
            departments: [],
            jobRoles: [],
            trainingTypes: [],
            trainingFrequencies: []
        };
    },

    saveMasterData(data) {
        this.set('lms_masterData', data);
    }
};

// ============================================
// Audit Trail (21 CFR Part 11 Compliance)
// ============================================

const AuditTrail = {
    log(action, details) {
        const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '{}');
        const auditEntry = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            userId: currentUser.id || 'system',
            userName: currentUser.name || 'System',
            userRole: currentUser.role || 'System',
            action: action,
            module: details.module || 'Unknown',
            recordId: details.recordId || null,
            originalValue: details.originalValue || null,
            newValue: details.newValue || null,
            reason: details.reason || null,
            ipAddress: details.ipAddress || 'N/A',
            userAgent: navigator.userAgent
        };

        const auditLogs = Storage.get('lms_auditTrail') || [];
        auditLogs.push(auditEntry);
        Storage.set('lms_auditTrail', auditLogs);

        console.log('Audit Trail:', auditEntry);
        return auditEntry;
    },

    getLogs(filters = {}) {
        let logs = Storage.get('lms_auditTrail') || [];
        
        if (filters.module) {
            logs = logs.filter(log => log.module === filters.module);
        }
        if (filters.userId) {
            logs = logs.filter(log => log.userId === filters.userId);
        }
        if (filters.startDate) {
            logs = logs.filter(log => new Date(log.timestamp) >= new Date(filters.startDate));
        }
        if (filters.endDate) {
            logs = logs.filter(log => new Date(log.timestamp) <= new Date(filters.endDate));
        }

        return logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }
};

// ============================================
// Electronic Signature (21 CFR Part 11)
// ============================================

const ESignature = {
    async requestSignature(action, reason) {
        return new Promise((resolve, reject) => {
            const modal = document.createElement('div');
            modal.className = 'modal fade';
            modal.innerHTML = `
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Electronic Signature Required</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <p class="mb-3"><strong>Action:</strong> ${action}</p>
                            <p class="mb-3"><strong>Reason:</strong> ${reason || 'N/A'}</p>
                            <div class="mb-3">
                                <label class="form-label">Username</label>
                                <input type="text" class="form-control" id="esign-username" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Password</label>
                                <input type="password" class="form-control" id="esign-password" required>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-primary" id="esign-submit">Sign</button>
                        </div>
                    </div>
                </div>
            `;

            document.body.appendChild(modal);
            const bsModal = new bootstrap.Modal(modal);
            bsModal.show();

            document.getElementById('esign-submit').addEventListener('click', () => {
                const username = document.getElementById('esign-username').value;
                const password = document.getElementById('esign-password').value;
                const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '{}');

                if (username === currentUser.username && password === currentUser.password) {
                    const signature = {
                        name: currentUser.name,
                        role: currentUser.role,
                        username: username,
                        timestamp: new Date().toISOString(),
                        action: action,
                        reason: reason
                    };

                    AuditTrail.log('E-Signature', {
                        module: 'System',
                        reason: reason,
                        newValue: JSON.stringify(signature)
                    });

                    bsModal.hide();
                    document.body.removeChild(modal);
                    resolve(signature);
                } else {
                    showToast('Invalid credentials', 'danger');
                    reject(new Error('Invalid credentials'));
                }
            });

            modal.addEventListener('hidden.bs.modal', () => {
                if (document.body.contains(modal)) {
                    document.body.removeChild(modal);
                }
            });
        });
    }
};

// ============================================
// Password Policy Validation
// ============================================

const PasswordPolicy = {
    validate(password, previousPasswords = []) {
        const errors = [];

        // Minimum length
        if (password.length < 8) {
            errors.push('Password must be at least 8 characters long');
        }

        // Complexity requirements
        if (!/[A-Z]/.test(password)) {
            errors.push('Password must contain at least one uppercase letter');
        }
        if (!/[a-z]/.test(password)) {
            errors.push('Password must contain at least one lowercase letter');
        }
        if (!/[0-9]/.test(password)) {
            errors.push('Password must contain at least one number');
        }
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
            errors.push('Password must contain at least one special character');
        }

        // History check (no reuse of last 5 passwords)
        if (previousPasswords.some(p => p === password)) {
            errors.push('Password cannot be reused (must be different from last 5 passwords)');
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    },

    checkFirstTimeLogin(user) {
        return user.firstTimeLogin === true || user.passwordChanged === false;
    }
};

// ============================================
// Validation Utilities
// ============================================

const Validation = {
    required(value, fieldName) {
        if (!value || (typeof value === 'string' && value.trim() === '')) {
            return `${fieldName} is required`;
        }
        return null;
    },

    email(value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            return 'Invalid email format';
        }
        return null;
    },

    minLength(value, min, fieldName) {
        if (value.length < min) {
            return `${fieldName} must be at least ${min} characters`;
        }
        return null;
    },

    maxLength(value, max, fieldName) {
        if (value.length > max) {
            return `${fieldName} must not exceed ${max} characters`;
        }
        return null;
    },

    validateForm(formElement) {
        const errors = [];
        const requiredFields = formElement.querySelectorAll('[required]');
        
        requiredFields.forEach(field => {
            const error = this.required(field.value, field.getAttribute('name') || field.id);
            if (error) {
                errors.push(error);
                field.classList.add('is-invalid');
            } else {
                field.classList.remove('is-invalid');
            }
        });

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }
};

// ============================================
// Toast Notifications
// ============================================

function showToast(message, type = 'info', duration = 3000) {
    const toastContainer = document.getElementById('toast-container') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type} border-0`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">${message}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;

    toastContainer.appendChild(toast);
    const bsToast = new bootstrap.Toast(toast, { delay: duration });
    bsToast.show();

    toast.addEventListener('hidden.bs.toast', () => {
        toast.remove();
    });
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container position-fixed top-0 end-0 p-3';
    container.style.zIndex = '9999';
    document.body.appendChild(container);
    return container;
}

// ============================================
// Confirmation Dialog
// ============================================

function confirmAction(message, title = 'Confirm Action') {
    return new Promise((resolve) => {
        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${title}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <p>${message}</p>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" id="confirm-btn">Confirm</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();

        document.getElementById('confirm-btn').addEventListener('click', () => {
            bsModal.hide();
            document.body.removeChild(modal);
            resolve(true);
        });

        modal.addEventListener('hidden.bs.modal', () => {
            if (document.body.contains(modal)) {
                document.body.removeChild(modal);
            }
            resolve(false);
        });
    });
}

// ============================================
// Date Utilities
// ============================================

const DateUtils = {
    format(date, format = 'YYYY-MM-DD') {
        if (!date) return '';
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const seconds = String(d.getSeconds()).padStart(2, '0');

        return format
            .replace('YYYY', year)
            .replace('MM', month)
            .replace('DD', day)
            .replace('HH', hours)
            .replace('mm', minutes)
            .replace('ss', seconds);
    },

    addDays(date, days) {
        const result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    },

    addMonths(date, months) {
        const result = new Date(date);
        result.setMonth(result.getMonth() + months);
        return result;
    },

    addYears(date, years) {
        const result = new Date(date);
        result.setFullYear(result.getFullYear() + years);
        return result;
    },

    isOverdue(date) {
        return new Date(date) < new Date();
    }
};

// ============================================
// Unique ID Generator
// ============================================

function generateId(prefix = '') {
    return prefix + Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// ============================================
// Initialize on page load
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    Storage.init();
    createToastContainer();
});


/**
 * Admin Module JavaScript
 */

// Check admin access
const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '{}');
if (!currentUser.id || (currentUser.role !== 'Admin' && currentUser.role !== 'Trainer')) {
    // window.location.href = 'dashboard.html';
}

// Load users table
function loadUsers() {
    const users = Storage.getUsers();
    const tbody = document.getElementById('usersTableBody');
    
    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No users found</td></tr>';
        return;
    }

    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.employeeId || 'N/A'}</td>
            <td>${user.name || 'N/A'}</td>
            <td>${user.username || 'N/A'}</td>
            <td>${user.email || 'N/A'}</td>
            <td><span class="badge bg-${getRoleBadgeColor(user.role)}">${user.role || 'N/A'}</span></td>
            <td>${user.department || 'N/A'}</td>
            <td><span class="badge bg-${user.status === 'Active' ? 'success' : 'secondary'}">${user.status || 'Inactive'}</span></td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editUser('${user.id}')" title="Edit">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-warning" onclick="resetPassword('${user.id}')" title="Reset Password">
                    <i class="bi bi-key"></i>
                </button>
                ${user.status === 'Active' ? 
                    `<button class="btn btn-sm btn-danger" onclick="deactivateUser('${user.id}')" title="Deactivate">` :
                    `<button class="btn btn-sm btn-success" onclick="activateUser('${user.id}')" title="Activate">`
                }
                    <i class="bi bi-${user.status === 'Active' ? 'x-circle' : 'check-circle'}"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function getRoleBadgeColor(role) {
    switch(role) {
        case 'Admin': return 'danger';
        case 'Trainer': return 'primary';
        case 'Employee': return 'success';
        default: return 'secondary';
    }
}

function filterUsers() {
    const search = document.getElementById('userSearch').value.toLowerCase();
    const roleFilter = document.getElementById('roleFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    
    const rows = document.querySelectorAll('#usersTableBody tr');
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        const role = row.querySelector('td:nth-child(5)').textContent;
        const status = row.querySelector('td:nth-child(7)').textContent;
        
        const matchesSearch = !search || text.includes(search);
        const matchesRole = !roleFilter || role.includes(roleFilter);
        const matchesStatus = !statusFilter || status.includes(statusFilter);
        
        row.style.display = (matchesSearch && matchesRole && matchesStatus) ? '' : 'none';
    });
}

function showUserModal(userId = null) {
    const modal = new bootstrap.Modal(document.getElementById('userModal'));
    const form = document.getElementById('userForm');
    form.reset();
    
    // Load master data for dropdowns
    loadMasterDataDropdowns();
    
    if (userId) {
        const user = Storage.getUserById(userId);
        if (user) {
            document.getElementById('userModalTitle').textContent = 'Edit User';
            document.getElementById('userId').value = user.id;
            document.getElementById('employeeId').value = user.employeeId || '';
            document.getElementById('username').value = user.username || '';
            document.getElementById('fullName').value = user.name || '';
            document.getElementById('email').value = user.email || '';
            document.getElementById('role').value = user.role || '';
            document.getElementById('department').value = user.department || '';
            document.getElementById('jobRole').value = user.jobRole || '';
            document.getElementById('status').value = user.status || 'Active';
            document.getElementById('passwordSection').style.display = 'none';
        }
    } else {
        document.getElementById('userModalTitle').textContent = 'Create User';
        document.getElementById('passwordSection').style.display = 'block';
    }
    
    modal.show();
}

async function saveUser() {
    const form = document.getElementById('userForm');
    const validation = Validation.validateForm(form);
    
    if (!validation.valid) {
        showToast(validation.errors.join(', '), 'danger');
        return;
    }

    // Check if e-signature required (for user creation/modification)
    try {
        await ESignature.requestSignature('Create/Modify User', 'User management operation');
    } catch (e) {
        return; // User cancelled
    }

    const userId = document.getElementById('userId').value;
    const employeeId = document.getElementById('employeeId').value;
    const username = document.getElementById('username').value;
    
    // Check for duplicate employee ID or username
    const users = Storage.getUsers();
    const duplicate = users.find(u => 
        u.id !== userId && (u.employeeId === employeeId || u.username === username)
    );
    
    if (duplicate) {
        showToast('Employee ID or Username already exists', 'danger');
        return;
    }

    const userData = {
        id: userId || generateId('user_'),
        employeeId: employeeId,
        username: username,
        name: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        role: document.getElementById('role').value,
        department: document.getElementById('department').value,
        jobRole: document.getElementById('jobRole').value,
        status: document.getElementById('status').value,
        firstTimeLogin: !userId, // New users must change password
        passwordChanged: false,
        passwordHistory: [],
        createdAt: userId ? Storage.getUserById(userId).createdAt : new Date().toISOString(),
        createdBy: currentUser.id,
        updatedAt: new Date().toISOString(),
        updatedBy: currentUser.id
    };

    if (!userId) {
        // New user - set initial password
        userData.password = document.getElementById('password').value || 'Password@123';
    }

    const originalUser = userId ? Storage.getUserById(userId) : null;
    Storage.saveUser(userData);

    // Audit trail
    AuditTrail.log(userId ? 'User Modified' : 'User Created', {
        module: 'Admin',
        recordId: userData.id,
        originalValue: originalUser ? JSON.stringify(originalUser) : null,
        newValue: JSON.stringify(userData),
        reason: userId ? 'User information updated' : 'New user created'
    });

    showToast(`User ${userId ? 'updated' : 'created'} successfully`, 'success');
    bootstrap.Modal.getInstance(document.getElementById('userModal')).hide();
    loadUsers();
    loadMasterData();
}

function editUser(userId) {
    showUserModal(userId);
}

async function resetPassword(userId) {
    const confirmed = await confirmAction('Are you sure you want to reset this user\'s password?', 'Reset Password');
    if (!confirmed) return;

    try {
        await ESignature.requestSignature('Password Reset', 'Administrative password reset');
    } catch (e) {
        return;
    }

    const user = Storage.getUserById(userId);
    if (user) {
        user.password = 'Password@123';
        user.firstTimeLogin = true;
        user.passwordChanged = false;
        Storage.saveUser(user);

        AuditTrail.log('Password Reset', {
            module: 'Admin',
            userId: userId,
            reason: 'Password reset by administrator'
        });

        showToast('Password reset successfully. User must change password on next login.', 'success');
    }
}

async function deactivateUser(userId) {
    const confirmed = await confirmAction('Are you sure you want to deactivate this user?', 'Deactivate User');
    if (!confirmed) return;

    const user = Storage.getUserById(userId);
    if (user) {
        const originalStatus = user.status;
        user.status = 'Inactive';
        Storage.saveUser(user);

        AuditTrail.log('User Deactivated', {
            module: 'Admin',
            recordId: userId,
            originalValue: originalStatus,
            newValue: 'Inactive',
            reason: 'User account deactivated'
        });

        showToast('User deactivated successfully', 'success');
        loadUsers();
    }
}

async function activateUser(userId) {
    const confirmed = await confirmAction('Are you sure you want to activate this user?', 'Activate User');
    if (!confirmed) return;

    const user = Storage.getUserById(userId);
    if (user) {
        const originalStatus = user.status;
        user.status = 'Active';
        Storage.saveUser(user);

        AuditTrail.log('User Activated', {
            module: 'Admin',
            recordId: userId,
            originalValue: originalStatus,
            newValue: 'Active',
            reason: 'User account activated'
        });

        showToast('User activated successfully', 'success');
        loadUsers();
    }
}

function showBulkImportModal() {
    const modal = new bootstrap.Modal(document.getElementById('bulkImportModal'));
    document.getElementById('csvFile').value = '';
    modal.show();
}

function importUsers() {
    const fileInput = document.getElementById('csvFile');
    const file = fileInput.files[0];
    
    if (!file) {
        showToast('Please select a CSV file', 'warning');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        const text = e.target.result;
        const lines = text.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.trim());
        
        const users = [];
        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim());
            if (values.length >= 7) {
                users.push({
                    employeeId: values[0],
                    username: values[1],
                    name: values[2],
                    email: values[3],
                    role: values[4],
                    department: values[5],
                    jobRole: values[6],
                    password: 'Password@123',
                    status: 'Active',
                    firstTimeLogin: true,
                    passwordChanged: false,
                    passwordHistory: []
                });
            }
        }

        // Save imported users
        const existingUsers = Storage.getUsers();
        users.forEach(user => {
            user.id = generateId('user_');
            user.createdAt = new Date().toISOString();
            user.createdBy = currentUser.id;
            existingUsers.push(user);
        });
        Storage.set('lms_users', existingUsers);

        AuditTrail.log('Bulk User Import', {
            module: 'Admin',
            reason: `Imported ${users.length} users via CSV`
        });

        showToast(`Successfully imported ${users.length} users`, 'success');
        bootstrap.Modal.getInstance(document.getElementById('bulkImportModal')).hide();
        loadUsers();
    };
    
    reader.readAsText(file);
}

// Master Data Management
function loadMasterData() {
    const masterData = Storage.getMasterData();
    
    // Load departments
    const deptList = document.getElementById('departmentsList');
    deptList.innerHTML = masterData.departments.map((dept, index) => `
        <li class="list-group-item d-flex justify-content-between align-items-center">
            ${dept}
            <button class="btn btn-sm btn-danger" onclick="removeDepartment(${index})">
                <i class="bi bi-trash"></i>
            </button>
        </li>
    `).join('') || '<li class="list-group-item text-muted">No departments added</li>';

    // Load job roles
    const jobRolesList = document.getElementById('jobRolesList');
    jobRolesList.innerHTML = masterData.jobRoles.map((role, index) => `
        <li class="list-group-item d-flex justify-content-between align-items-center">
            ${role}
            <button class="btn btn-sm btn-danger" onclick="removeJobRole(${index})">
                <i class="bi bi-trash"></i>
            </button>
        </li>
    `).join('') || '<li class="list-group-item text-muted">No job roles added</li>';

    // Load training types
    const trainingTypesList = document.getElementById('trainingTypesList');
    trainingTypesList.innerHTML = masterData.trainingTypes.map((type, index) => `
        <li class="list-group-item d-flex justify-content-between align-items-center">
            ${type}
            <button class="btn btn-sm btn-danger" onclick="removeTrainingType(${index})">
                <i class="bi bi-trash"></i>
            </button>
        </li>
    `).join('') || '<li class="list-group-item text-muted">No training types added</li>';

    // Load training frequencies
    const frequenciesList = document.getElementById('trainingFrequenciesList');
    frequenciesList.innerHTML = masterData.trainingFrequencies.map((freq, index) => `
        <li class="list-group-item d-flex justify-content-between align-items-center">
            ${freq}
            <button class="btn btn-sm btn-danger" onclick="removeTrainingFrequency(${index})">
                <i class="bi bi-trash"></i>
            </button>
        </li>
    `).join('') || '<li class="list-group-item text-muted">No training frequencies added</li>';
}

function loadMasterDataDropdowns() {
    const masterData = Storage.getMasterData();
    
    const deptSelect = document.getElementById('department');
    deptSelect.innerHTML = '<option value="">Select Department</option>' + 
        masterData.departments.map(dept => `<option value="${dept}">${dept}</option>`).join('');

    const jobRoleSelect = document.getElementById('jobRole');
    jobRoleSelect.innerHTML = '<option value="">Select Job Role</option>' + 
        masterData.jobRoles.map(role => `<option value="${role}">${role}</option>`).join('');
}

function addDepartment() {
    const dept = document.getElementById('newDepartment').value.trim();
    if (!dept) {
        showToast('Please enter a department name', 'warning');
        return;
    }

    const masterData = Storage.getMasterData();
    if (masterData.departments.includes(dept)) {
        showToast('Department already exists', 'warning');
        return;
    }

    masterData.departments.push(dept);
    Storage.saveMasterData(masterData);

    AuditTrail.log('Department Added', {
        module: 'Admin',
        reason: `Added department: ${dept}`
    });

    document.getElementById('newDepartment').value = '';
    loadMasterData();
    showToast('Department added successfully', 'success');
}

function removeDepartment(index) {
    const masterData = Storage.getMasterData();
    const dept = masterData.departments[index];
    
    if (confirm(`Are you sure you want to remove "${dept}"?`)) {
        masterData.departments.splice(index, 1);
        Storage.saveMasterData(masterData);
        
        AuditTrail.log('Department Removed', {
            module: 'Admin',
            reason: `Removed department: ${dept}`
        });
        
        loadMasterData();
        showToast('Department removed', 'success');
    }
}

function addJobRole() {
    const role = document.getElementById('newJobRole').value.trim();
    if (!role) {
        showToast('Please enter a job role name', 'warning');
        return;
    }

    const masterData = Storage.getMasterData();
    if (masterData.jobRoles.includes(role)) {
        showToast('Job role already exists', 'warning');
        return;
    }

    masterData.jobRoles.push(role);
    Storage.saveMasterData(masterData);

    AuditTrail.log('Job Role Added', {
        module: 'Admin',
        reason: `Added job role: ${role}`
    });

    document.getElementById('newJobRole').value = '';
    loadMasterData();
    showToast('Job role added successfully', 'success');
}

function removeJobRole(index) {
    const masterData = Storage.getMasterData();
    const role = masterData.jobRoles[index];
    
    if (confirm(`Are you sure you want to remove "${role}"?`)) {
        masterData.jobRoles.splice(index, 1);
        Storage.saveMasterData(masterData);
        
        AuditTrail.log('Job Role Removed', {
            module: 'Admin',
            reason: `Removed job role: ${role}`
        });
        
        loadMasterData();
        showToast('Job role removed', 'success');
    }
}

function addTrainingType() {
    const type = document.getElementById('newTrainingType').value.trim();
    if (!type) {
        showToast('Please enter a training type name', 'warning');
        return;
    }

    const masterData = Storage.getMasterData();
    if (masterData.trainingTypes.includes(type)) {
        showToast('Training type already exists', 'warning');
        return;
    }

    masterData.trainingTypes.push(type);
    Storage.saveMasterData(masterData);

    AuditTrail.log('Training Type Added', {
        module: 'Admin',
        reason: `Added training type: ${type}`
    });

    document.getElementById('newTrainingType').value = '';
    loadMasterData();
    showToast('Training type added successfully', 'success');
}

function removeTrainingType(index) {
    const masterData = Storage.getMasterData();
    const type = masterData.trainingTypes[index];
    
    if (confirm(`Are you sure you want to remove "${type}"?`)) {
        masterData.trainingTypes.splice(index, 1);
        Storage.saveMasterData(masterData);
        
        AuditTrail.log('Training Type Removed', {
            module: 'Admin',
            reason: `Removed training type: ${type}`
        });
        
        loadMasterData();
        showToast('Training type removed', 'success');
    }
}

function addTrainingFrequency() {
    const freq = document.getElementById('newTrainingFrequency').value.trim();
    if (!freq) {
        showToast('Please enter a training frequency', 'warning');
        return;
    }

    const masterData = Storage.getMasterData();
    if (masterData.trainingFrequencies.includes(freq)) {
        showToast('Training frequency already exists', 'warning');
        return;
    }

    masterData.trainingFrequencies.push(freq);
    Storage.saveMasterData(masterData);

    AuditTrail.log('Training Frequency Added', {
        module: 'Admin',
        reason: `Added training frequency: ${freq}`
    });

    document.getElementById('newTrainingFrequency').value = '';
    loadMasterData();
    showToast('Training frequency added successfully', 'success');
}

function removeTrainingFrequency(index) {
    const masterData = Storage.getMasterData();
    const freq = masterData.trainingFrequencies[index];
    
    if (confirm(`Are you sure you want to remove "${freq}"?`)) {
        masterData.trainingFrequencies.splice(index, 1);
        Storage.saveMasterData(masterData);
        
        AuditTrail.log('Training Frequency Removed', {
            module: 'Admin',
            reason: `Removed training frequency: ${freq}`
        });
        
        loadMasterData();
        showToast('Training frequency removed', 'success');
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadUsers();
    loadMasterData();
});


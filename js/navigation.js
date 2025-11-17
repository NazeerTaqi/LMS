/**
 * Navigation Component
 * Handles sidebar navigation and routing
 */

function renderNavigation() {
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '{}');
    
    if (!currentUser.id) {
        return; // Don't render nav if not logged in
    }

    const navHTML = `
        <div class="sidebar" id="sidebar">
            <div class="sidebar-header">
                <h3><i class="bi bi-mortarboard-fill"></i> LMS</h3>
                <p>Learning Management System</p>
            </div>
            <nav class="sidebar-menu">
                <ul class="nav flex-column">
                    <li class="nav-item">
                        <a class="nav-link" href="dashboard.html">
                            <i class="bi bi-speedometer2"></i>
                            <span>Dashboard</span>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="admin.html">
                            <i class="bi bi-person-gear"></i>
                            <span>Admin Module</span>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="induction.html">
                            <i class="bi bi-file-earmark-person"></i>
                            <span>Induction Program</span>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="job-description.html">
                            <i class="bi bi-file-text"></i>
                            <span>Job Description & TNI</span>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="courses.html">
                            <i class="bi bi-book"></i>
                            <span>Course Management</span>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="question-bank.html">
                            <i class="bi bi-question-circle"></i>
                            <span>Question Bank</span>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="assessments.html">
                            <i class="bi bi-clipboard-check"></i>
                            <span>Assessments</span>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="training.html">
                            <i class="bi bi-play-circle"></i>
                            <span>Training Management</span>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="qualifications.html">
                            <i class="bi bi-award"></i>
                            <span>Trainer & Employee Qualification</span>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="certificates.html">
                            <i class="bi bi-trophy"></i>
                            <span>Certificates</span>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="audit-trail.html">
                            <i class="bi bi-journal-text"></i>
                            <span>Audit Trail</span>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="reports.html">
                            <i class="bi bi-graph-up"></i>
                            <span>Reports & Dashboard</span>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="backup.html">
                            <i class="bi bi-archive"></i>
                            <span>Backup & Restore</span>
                        </a>
                    </li>
                </ul>
            </nav>
            <div class="sidebar-footer">
                <div class="user-info">
                    <div class="user-avatar bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" style="width: 40px; height: 40px; margin-right: 0.75rem;">
                        ${currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div class="user-details">
                        <p class="user-name mb-0">${currentUser.name || 'User'}</p>
                        <p class="user-role mb-0">${currentUser.role || 'Employee'}</p>
                    </div>
                    <button class="btn btn-sm btn-outline-danger ms-auto" onclick="logout()">
                        <i class="bi bi-box-arrow-right"></i>
                    </button>
                </div>
            </div>
        </div>
        <div class="top-navbar">
            <button class="toggle-sidebar" onclick="toggleSidebar()">
                <i class="bi bi-list"></i>
            </button>
            <div class="d-flex align-items-center">
                <span class="me-3">${currentUser.name || 'User'}</span>
                <button class="btn btn-sm btn-outline-danger" onclick="logout()">
                    <i class="bi bi-box-arrow-right"></i> Logout
                </button>
            </div>
        </div>
    `;

    const container = document.getElementById('app-container') || document.body;
    const mainContent = container.querySelector('#main-content') || container;
    
    if (container.id === 'app-container') {
        container.insertAdjacentHTML('afterbegin', navHTML);
    } else {
        container.innerHTML = navHTML + container.innerHTML;
    }

    // Set active nav link based on current page
    setActiveNavLink();
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.querySelector('.main-content');
    
    if (window.innerWidth <= 768) {
        sidebar.classList.toggle('show');
    } else {
        sidebar.classList.toggle('collapsed');
        if (mainContent) {
            mainContent.classList.toggle('expanded');
        }
    }
}

function setActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
    const navLinks = document.querySelectorAll('.sidebar-menu .nav-link');
    
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'dashboard.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }
}

// Render navigation when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderNavigation);
} else {
    renderNavigation();
}


// --- MOCK DATA ---
const mockData = {
    users: {
        employee: { name: 'Budi Santoso', role: 'Employee', division: 'IT' },
        hod: { name: 'Sarah Connor', role: 'Head of Division', division: 'IT' },
        hr: { name: 'Anita Ratna', role: 'HR Staff', division: 'HR' },
        head_hr: { name: 'Bapak Direktur HR', role: 'Head of HR', division: 'HR' }
    },
    masterKPI: [
        { id: 'KPI-001', program: 'System Uptime', category: 'Technical' },
        { id: 'KPI-002', program: 'Bug Fix SLA', category: 'Support' },
        { id: 'KPI-003', program: 'Feature Delivery', category: 'Project' }
    ],
    targetKPI: [
        { id: 1, empName: 'Budi Santoso', kpiId: 'KPI-001', target: '99.9%', weight: 40 },
        { id: 2, empName: 'Budi Santoso', kpiId: 'KPI-002', target: '< 24h', weight: 30 },
        { id: 3, empName: 'Budi Santoso', kpiId: 'KPI-003', target: '4 Features/mo', weight: 30 }
    ],
    realisasiKPI: [
        { id: 1, targetId: 1, kpiName: 'System Uptime', target: '99.9%', realisasi: '99.8%', status: 'approved' },
        { id: 2, targetId: 2, kpiName: 'Bug Fix SLA', target: '< 24h', realisasi: '18h', status: 'pending' },
        { id: 3, targetId: 3, kpiName: 'Feature Delivery', target: '4 Features/mo', realisasi: 'Draft', status: 'draft' }
    ],
    employeesUnderHOD: [
        { name: 'Budi Santoso', score: '85%', status: 'Pending Review' },
        { name: 'Andi Wijaya', score: '92%', status: 'Approved' },
        { name: 'Siti Aminah', score: '-', status: 'Draft' }
    ],
    reports: [
        { empName: 'Budi Santoso', division: 'IT', score: '88%', tukin: 'Rp 5.500.000', status: 'Pending Approval' },
        { empName: 'Andi Wijaya', division: 'IT', score: '92%', tukin: 'Rp 6.000.000', status: 'Approved' }
    ]
};

// --- APP STATE ---
let currentUser = null;
let currentRole = null;

// --- CONFIGURATION ---
const menuConfig = {
    employee: [
        { id: 'dashboard_emp', icon: 'ph-squares-four', label: 'My Dashboard' },
        { id: 'realization_input', icon: 'ph-pencil-line', label: 'Input Realization' }
    ],
    hod: [
        { id: 'dashboard_hod', icon: 'ph-users-three', label: 'Team Dashboard' },
        { id: 'target_setup', icon: 'ph-target', label: 'KPI Target Setup' }
    ],
    hr: [
        { id: 'dashboard_hr', icon: 'ph-database', label: 'Master KPI' },
        { id: 'reporting', icon: 'ph-file-text', label: 'Reports & Tukin' }
    ],
    head_hr: [
        { id: 'dashboard_head', icon: 'ph-check-circle', label: 'Approval Queue' },
        { id: 'reporting', icon: 'ph-chart-bar', label: 'Performance Analytics' }
    ]
};

// --- DOM ELEMENTS ---
const loginScreen = document.getElementById('login-screen');
const appShell = document.getElementById('app-shell');
const loginForm = document.getElementById('login-form');
const logoutBtn = document.getElementById('logout-btn');
const sidebarNav = document.getElementById('sidebar-nav');
const mainContent = document.getElementById('main-content');
const topbarBreadcrumb = document.getElementById('topbar-breadcrumb');

// Profile Elements
const sidebarAvatar = document.getElementById('sidebar-avatar');
const sidebarName = document.getElementById('sidebar-name');
const sidebarRole = document.getElementById('sidebar-role');

// --- INITIALIZATION ---
function init() {
    // Show login screen by default
    loginScreen.classList.add('active');
    appShell.classList.remove('active');

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const role = document.getElementById('login-role').value;
        if (role) login(role);
    });

    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });
}

// --- AUTH ---
function login(role) {
    currentRole = role;
    currentUser = mockData.users[role];
    
    // Update Profile UI
    sidebarName.textContent = currentUser.name;
    sidebarRole.textContent = currentUser.role;
    sidebarAvatar.textContent = currentUser.name.charAt(0);

    // Build Navigation
    buildNavigation(role);

    // Switch Screens
    loginScreen.classList.remove('active');
    appShell.classList.add('active');

    // Load first menu item
    if (menuConfig[role].length > 0) {
        loadMenu(menuConfig[role][0].id, menuConfig[role][0].label);
    }
}

function logout() {
    currentUser = null;
    currentRole = null;
    loginScreen.classList.add('active');
    appShell.classList.remove('active');
    document.getElementById('login-form').reset();
}

// --- NAVIGATION ---
function buildNavigation(role) {
    sidebarNav.innerHTML = '';
    const menus = menuConfig[role] || [];
    
    menus.forEach((menu, index) => {
        const a = document.createElement('a');
        a.href = '#';
        a.className = `nav-item ${index === 0 ? 'active' : ''}`;
        a.innerHTML = `<i class="ph ${menu.icon}"></i><span>${menu.label}</span>`;
        a.dataset.id = menu.id;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            // Update active class
            document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
            a.classList.add('active');
            loadMenu(menu.id, menu.label);
        });
        sidebarNav.appendChild(a);
    });
}

function loadMenu(menuId, label) {
    topbarBreadcrumb.textContent = label;
    mainContent.innerHTML = ''; // Clear current content

    switch (menuId) {
        case 'dashboard_emp': renderEmployeeDashboard(); break;
        case 'realization_input': renderRealizationInput(); break;
        case 'dashboard_hod': renderHODDashboard(); break;
        case 'target_setup': renderTargetSetup(); break;
        case 'dashboard_hr': renderHRDashboard(); break;
        case 'reporting': renderReporting(); break;
        case 'dashboard_head': renderHeadHRDashboard(); break;
        default: mainContent.innerHTML = `<div class="empty-state"><h3>Work in progress</h3></div>`;
    }
}

// --- MODULE RENDERERS ---

function getBadgeHtml(status) {
    const s = status.toLowerCase();
    if (s === 'approved') return `<span class="badge badge-approved">Approved</span>`;
    if (s === 'pending' || s === 'pending review' || s === 'pending approval') return `<span class="badge badge-pending">${status}</span>`;
    if (s === 'rejected') return `<span class="badge badge-rejected">Rejected</span>`;
    return `<span class="badge badge-draft">${status}</span>`;
}

function renderEmployeeDashboard() {
    const html = `
        <div class="section-header">
            <h3>Overview</h3>
            <button class="btn btn-primary btn-sm"><i class="ph ph-download-simple"></i> Download PDF</button>
        </div>
        <div class="dashboard-grid grid-cols-3">
            <div class="card stat-card">
                <div class="stat-icon blue"><i class="ph ph-target"></i></div>
                <div class="stat-content">
                    <h4>Total KPIs</h4>
                    <div class="value">3</div>
                </div>
            </div>
            <div class="card stat-card">
                <div class="stat-icon orange"><i class="ph ph-clock-countdown"></i></div>
                <div class="stat-content">
                    <h4>Pending Review</h4>
                    <div class="value">1</div>
                </div>
            </div>
            <div class="card stat-card">
                <div class="stat-icon green"><i class="ph ph-check-circle"></i></div>
                <div class="stat-content">
                    <h4>Achievement Score</h4>
                    <div class="value">88%</div>
                </div>
            </div>
        </div>

        <div class="card mb-6">
            <div class="flex justify-between items-center mb-4">
                <h4 class="font-semibold">Overall Progress</h4>
                <span class="text-sm text-muted">Period: Q3 2026</span>
            </div>
            <div class="progress-wrapper">
                <div class="progress-header">
                    <span>Target vs Realization</span>
                    <span>75% Completed</span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: 75%"></div>
                </div>
            </div>
        </div>

        <div class="table-container">
            <div class="table-header">
                <h4 class="font-semibold">My KPI Realization</h4>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Program / KPI</th>
                        <th>Target</th>
                        <th>Realization</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${mockData.realisasiKPI.map(kpi => `
                        <tr>
                            <td class="font-semibold">${kpi.kpiName}</td>
                            <td>${kpi.target}</td>
                            <td>${kpi.realisasi}</td>
                            <td>${getBadgeHtml(kpi.status)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    mainContent.innerHTML = html;
}

function renderRealizationInput() {
    const html = `
        <div class="section-header">
            <h3>Input KPI Realization</h3>
            <button class="btn btn-primary">Submit All for Review</button>
        </div>
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>KPI Name</th>
                        <th>Target</th>
                        <th>Weight</th>
                        <th>Actual Realization Input</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${mockData.targetKPI.map(t => `
                        <tr>
                            <td class="font-semibold">${t.kpiId}</td>
                            <td>${t.target}</td>
                            <td>${t.weight}%</td>
                            <td><input type="text" class="form-control" style="padding: 0.5rem; border: 1px solid var(--border); border-radius: 4px; width: 100%;" placeholder="Enter actual value"></td>
                            <td><button class="btn btn-secondary btn-sm">Save Draft</button></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    mainContent.innerHTML = html;
}

function renderHODDashboard() {
    const html = `
        <div class="section-header">
            <h3>Team Performance Overview</h3>
        </div>
        <div class="dashboard-grid grid-cols-4">
            <div class="card stat-card">
                <div class="stat-content">
                    <h4>Total Team</h4>
                    <div class="value">12</div>
                </div>
            </div>
            <div class="card stat-card">
                <div class="stat-content">
                    <h4>Avg Team Score</h4>
                    <div class="value text-primary">89.5%</div>
                </div>
            </div>
            <div class="card stat-card">
                <div class="stat-content">
                    <h4>Pending Reviews</h4>
                    <div class="value text-warning">4</div>
                </div>
            </div>
        </div>

        <div class="table-container">
            <div class="table-header">
                <h4 class="font-semibold">Team Members (Direct Reports)</h4>
                <div class="filter-bar">
                    <input type="text" placeholder="Search employee...">
                    <select><option>All Status</option><option>Pending Review</option></select>
                </div>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Employee Name</th>
                        <th>Calculated Score</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${mockData.employeesUnderHOD.map(emp => `
                        <tr>
                            <td class="font-semibold">${emp.name}</td>
                            <td>${emp.score}</td>
                            <td>${getBadgeHtml(emp.status)}</td>
                            <td>
                                <button class="btn btn-sm btn-primary">Review KPI</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    mainContent.innerHTML = html;
}

function renderTargetSetup() {
    const html = `
        <div class="section-header">
            <h3>Setup KPI Targets</h3>
            <button class="btn btn-primary"><i class="ph ph-plus"></i> Assign New Target</button>
        </div>
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>Employee Name</th>
                        <th>KPI Category</th>
                        <th>Target Value</th>
                        <th>Weight</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${mockData.targetKPI.map(t => `
                        <tr>
                            <td>${t.empName}</td>
                            <td class="font-semibold">${t.kpiId}</td>
                            <td>${t.target}</td>
                            <td>${t.weight}%</td>
                            <td>
                                <button class="btn btn-sm btn-secondary"><i class="ph ph-pencil"></i></button>
                                <button class="btn btn-sm btn-danger"><i class="ph ph-trash"></i></button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    mainContent.innerHTML = html;
}

function renderHRDashboard() {
    const html = `
        <div class="section-header">
            <h3>Master KPI Database</h3>
            <button class="btn btn-primary"><i class="ph ph-plus"></i> Create Master KPI</button>
        </div>
        <div class="table-container">
            <div class="table-header">
                <div class="filter-bar">
                    <select><option>Filter Category</option><option>Technical</option><option>Support</option></select>
                </div>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>KPI ID</th>
                        <th>Program / Description</th>
                        <th>Category</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${mockData.masterKPI.map(kpi => `
                        <tr>
                            <td class="font-semibold">${kpi.id}</td>
                            <td>${kpi.program}</td>
                            <td><span class="badge badge-draft">${kpi.category}</span></td>
                            <td>
                                <button class="btn btn-sm btn-secondary">Edit</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    mainContent.innerHTML = html;
}

function renderHeadHRDashboard() {
    const html = `
        <div class="section-header">
            <h3>Executive Approval Queue</h3>
        </div>
        <div class="dashboard-grid grid-cols-2">
            <div class="card flex justify-between items-center" style="border-left: 4px solid var(--status-warning);">
                <div>
                    <h4 class="text-muted text-sm font-semibold">Tukin Approvals Pending</h4>
                    <div class="value text-xl font-bold mt-1">12 Employees</div>
                </div>
                <button class="btn btn-primary">Review All</button>
            </div>
            <div class="card flex justify-between items-center" style="border-left: 4px solid var(--status-success);">
                <div>
                    <h4 class="text-muted text-sm font-semibold">Total Tukin Budget (Approved)</h4>
                    <div class="value text-xl font-bold mt-1">Rp 125.000.000</div>
                </div>
                <button class="btn btn-secondary">View Audit</button>
            </div>
        </div>

        <div class="table-container mt-4">
            <div class="table-header">
                <h4 class="font-semibold">Final Approval Queue (Tukin)</h4>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Employee</th>
                        <th>Division</th>
                        <th>Final Score</th>
                        <th>Calculated Tukin</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${mockData.reports.filter(r => r.status.includes('Pending')).map(r => `
                        <tr>
                            <td class="font-semibold">${r.empName}</td>
                            <td>${r.division}</td>
                            <td>${r.score}</td>
                            <td class="font-semibold text-primary">${r.tukin}</td>
                            <td>
                                <button class="btn btn-sm btn-success">Approve</button>
                                <button class="btn btn-sm btn-danger">Reject</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    mainContent.innerHTML = html;
}

function renderReporting() {
    const html = `
        <div class="section-header">
            <h3>Company Performance & Tukin Report</h3>
            <div class="flex gap-2">
                <button class="btn btn-secondary"><i class="ph ph-file-csv"></i> Export Excel</button>
                <button class="btn btn-primary"><i class="ph ph-file-pdf"></i> Export PDF</button>
            </div>
        </div>
        
        <div class="table-container">
            <div class="table-header">
                <div class="filter-bar">
                    <select><option>Q3 2026</option></select>
                    <select><option>All Divisions</option><option>IT</option><option>HR</option></select>
                </div>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Employee</th>
                        <th>Division</th>
                        <th>KPI Score</th>
                        <th>Final Tukin</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${mockData.reports.map(r => `
                        <tr>
                            <td class="font-semibold">${r.empName}</td>
                            <td>${r.division}</td>
                            <td>${r.score}</td>
                            <td class="font-semibold text-primary">${r.tukin}</td>
                            <td>${getBadgeHtml(r.status)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    mainContent.innerHTML = html;
}

// Start app
document.addEventListener('DOMContentLoaded', init);

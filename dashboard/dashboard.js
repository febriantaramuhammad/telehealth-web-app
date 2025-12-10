// dashboard/dashboard.js - Versi Diperbaiki

// Base Module Class
class DashboardModule {
    constructor() {
        console.log('DashboardModule base class initialized');
        this.container = document.getElementById('module-content');
    }
    
    async load() {
        console.warn('load() method should be implemented by child class');
        if (this.container) {
            this.container.innerHTML = '<p>Module loading...</p>';
        }
        return Promise.resolve();
    }
    
    async unload() {
        console.log('Unloading module');
        if (this.container) {
            this.container.innerHTML = '';
        }
        return Promise.resolve();
    }
    
    createElement(tag, classes = '', content = '') {
        try {
            const element = document.createElement(tag);
            if (classes) element.className = classes;
            if (content) element.innerHTML = content;
            return element;
        } catch (error) {
            console.error('Error creating element:', error);
            return document.createElement('div');
        }
    }
}

// Overview Module - Diperbaiki
class OverviewModule extends DashboardModule {
    async load() {
        console.log('Loading Overview module');
        if (!this.container) {
            console.error('Module container not found');
            return;
        }
        
        try {
            this.container.innerHTML = `
                <div class="dashboard-overview">
                    <div class="welcome-banner">
                        <h1>Selamat datang, <span class="welcome-name"></span>!</h1>
                        <p>Ini adalah ringkasan aktivitas dan statistik praktik Anda hari ini.</p>
                        <div class="welcome-actions">
                            <button class="btn btn-primary" id="new-appointment-overview">
                                <i class="fas fa-plus"></i> Janji Baru
                            </button>
                            <button class="btn btn-secondary" id="start-telehealth-overview">
                                <i class="fas fa-video"></i> Mulai Konsultasi
                            </button>
                        </div>
                    </div>
                    
                    <div class="stats-grid" id="stats-grid">
                        <!-- Stats will be loaded dynamically -->
                    </div>
                    
                    <div class="quick-actions">
                        <div class="section-header">
                            <h2>Aksi Cepat</h2>
                        </div>
                        <div class="actions-grid" id="actions-grid">
                            <!-- Actions will be loaded based on role -->
                        </div>
                    </div>
                    
                    <div class="recent-activity">
                        <div class="section-header">
                            <h2>Aktivitas Terbaru</h2>
                            <a href="#" class="text-link view-all-activities">Lihat semua</a>
                        </div>
                        <ul class="activity-list" id="activity-list">
                            <!-- Activities will be loaded dynamically -->
                        </ul>
                    </div>
                </div>
            `;
            
            await this.loadStats();
            await this.loadActions();
            await this.loadActivities();
            
            // Update welcome name
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            const welcomeName = this.container.querySelector('.welcome-name');
            if (welcomeName && currentUser) {
                welcomeName.textContent = currentUser.name || 'Pengguna';
            }
            
            // Setup event listeners
            this.setupEventListeners();
            
            console.log('Overview module loaded successfully');
        } catch (error) {
            console.error('Error loading Overview module:', error);
            this.container.innerHTML = `
                <div class="error-state">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Error loading dashboard</h3>
                    <p>Terjadi kesalahan saat memuat dashboard. Silakan refresh halaman.</p>
                    <button class="btn btn-primary" onclick="location.reload()">Refresh Halaman</button>
                </div>
            `;
        }
    }
    
    async loadStats() {
        console.log('Loading overview stats');
        const statsGrid = document.getElementById('stats-grid');
        if (!statsGrid) return;
        
        try {
            const appointments = Database.get('appointments');
            const patients = Database.get('patients');
            const billing = Database.get('billing');
            const today = new Date().toISOString().split('T')[0];
            
            const todayAppointments = appointments.filter(apt => 
                apt.date === today && apt.status !== 'cancelled'
            ).length;
            
            const totalPatients = patients.length;
            
            const monthlyRevenue = billing
                .filter(bill => {
                    try {
                        const billDate = new Date(bill.createdAt);
                        const now = new Date();
                        return billDate.getMonth() === now.getMonth() && 
                               billDate.getFullYear() === now.getFullYear() &&
                               bill.status === 'paid';
                    } catch (e) {
                        return false;
                    }
                })
                .reduce((sum, bill) => sum + (Number(bill.amount) || 0), 0);
            
            const pendingTasks = appointments.filter(apt => 
                apt.status === 'pending' || apt.status === 'confirmed'
            ).length;
            
            statsGrid.innerHTML = `
                <div class="stat-card">
                    <div class="stat-icon appointments">
                        <i class="fas fa-calendar-check"></i>
                    </div>
                    <div class="stat-info">
                        <div class="stat-value">${todayAppointments}</div>
                        <div class="stat-label">Janji Hari Ini</div>
                        <div class="stat-change positive">+2 dari kemarin</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon patients">
                        <i class="fas fa-user-injured"></i>
                    </div>
                    <div class="stat-info">
                        <div class="stat-value">${totalPatients}</div>
                        <div class="stat-label">Total Pasien</div>
                        <div class="stat-change positive">+5 bulan ini</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon revenue">
                        <i class="fas fa-dollar-sign"></i>
                    </div>
                    <div class="stat-info">
                        <div class="stat-value">Rp ${monthlyRevenue.toLocaleString('id-ID')}</div>
                        <div class="stat-label">Pendapatan Bulan Ini</div>
                        <div class="stat-change positive">+12%</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon tasks">
                        <i class="fas fa-tasks"></i>
                    </div>
                    <div class="stat-info">
                        <div class="stat-value">${pendingTasks}</div>
                        <div class="stat-label">Tugas Tertunda</div>
                        <div class="stat-change negative">-3</div>
                    </div>
                </div>
            `;
        } catch (error) {
            console.error('Error loading stats:', error);
            statsGrid.innerHTML = '<p class="error">Error loading statistics</p>';
        }
    }
    
    async loadActions() {
        console.log('Loading quick actions');
        const actionsGrid = document.getElementById('actions-grid');
        if (!actionsGrid) return;
        
        try {
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            const isAdmin = currentUser?.role === 'admin';
            
            const actions = isAdmin ? [
                { icon: 'user-plus', label: 'Tambah Pasien', module: 'patients' },
                { icon: 'calendar-plus', label: 'Buat Janji', module: 'scheduling' },
                { icon: 'file-invoice', label: 'Buat Invoice', module: 'billing' },
                { icon: 'video', label: 'Konsultasi', module: 'telehealth' },
                { icon: 'file-medical', label: 'Catatan Klinis', module: 'documents' },
                { icon: 'cogs', label: 'Pengaturan', module: 'settings' }
            ] : [
                { icon: 'calendar-plus', label: 'Buat Janji', module: 'scheduling' },
                { icon: 'video', label: 'Konsultasi', module: 'telehealth' },
                { icon: 'file-medical', label: 'Catatan Saya', module: 'documents' },
                { icon: 'credit-card', label: 'Pembayaran', module: 'payments' },
                { icon: 'file-alt', label: 'Template', module: 'templates' },
                { icon: 'user-cog', label: 'Profil', module: 'settings' }
            ];
            
            actionsGrid.innerHTML = actions.map(action => `
                <button class="action-btn" data-module="${action.module}">
                    <i class="fas fa-${action.icon}"></i>
                    <span>${action.label}</span>
                </button>
            `).join('');
            
            // Add event listeners to action buttons
            actionsGrid.querySelectorAll('.action-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    const moduleName = btn.getAttribute('data-module');
                    console.log('Quick action clicked:', moduleName);
                    
                    if (dashboardManager && dashboardManager.loadModule) {
                        dashboardManager.loadModule(moduleName);
                        
                        // Update active menu
                        document.querySelectorAll('.menu-item').forEach(item => {
                            item.classList.remove('active');
                            if (item.getAttribute('data-module') === moduleName) {
                                item.classList.add('active');
                            }
                        });
                    } else {
                        console.error('Dashboard manager not available');
                        Notification.show('Sistem dashboard belum siap. Silakan refresh halaman.', 'error');
                    }
                });
            });
        } catch (error) {
            console.error('Error loading actions:', error);
            actionsGrid.innerHTML = '<p class="error">Error loading quick actions</p>';
        }
    }
    
    async loadActivities() {
        console.log('Loading recent activities');
        const activityList = document.getElementById('activity-list');
        if (!activityList) return;
        
        try {
            // Get recent activities from various sources
            const activities = [];
            
            // Recent appointments
            const recentAppointments = Database.get('appointments')
                .sort((a, b) => {
                    try {
                        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
                    } catch (e) {
                        return 0;
                    }
                })
                .slice(0, 3);
            
            recentAppointments.forEach(apt => {
                try {
                    activities.push({
                        type: 'appointment',
                        icon: 'calendar-check',
                        title: `Janji baru dengan ${apt.patientName || 'Pasien'}`,
                        time: DateTimeUtils.formatDateTime(apt.createdAt),
                        color: 'var(--primary-color)'
                    });
                } catch (e) {
                    console.warn('Error processing appointment:', e);
                }
            });
            
            // Sort activities by time
            activities.sort((a, b) => {
                try {
                    return new Date(b.time) - new Date(a.time);
                } catch (e) {
                    return 0;
                }
            });
            
            if (activities.length === 0) {
                activityList.innerHTML = `
                    <li class="activity-item empty">
                        <div class="empty-activity">
                            <i class="fas fa-calendar-alt"></i>
                            <p>Belum ada aktivitas terbaru</p>
                        </div>
                    </li>
                `;
                return;
            }
            
            activityList.innerHTML = activities.slice(0, 5).map(activity => `
                <li class="activity-item">
                    <div class="activity-icon" style="background: ${activity.color}">
                        <i class="fas fa-${activity.icon}"></i>
                    </div>
                    <div class="activity-content">
                        <div class="activity-title">${activity.title}</div>
                        <div class="activity-time">${activity.time}</div>
                    </div>
                </li>
            `).join('');
        } catch (error) {
            console.error('Error loading activities:', error);
            activityList.innerHTML = '<li class="error">Error loading activities</li>';
        }
    }
    
    setupEventListeners() {
        try {
            // New appointment button
            const newAppointmentBtn = this.container.querySelector('#new-appointment-overview');
            if (newAppointmentBtn) {
                newAppointmentBtn.addEventListener('click', () => {
                    if (dashboardManager && dashboardManager.loadModule) {
                        dashboardManager.loadModule('scheduling');
                        // Update active menu
                        document.querySelectorAll('.menu-item').forEach(item => {
                            item.classList.remove('active');
                            if (item.getAttribute('data-module') === 'scheduling') {
                                item.classList.add('active');
                            }
                        });
                    }
                });
            }
            
            // Start telehealth button
            const startTelehealthBtn = this.container.querySelector('#start-telehealth-overview');
            if (startTelehealthBtn) {
                startTelehealthBtn.addEventListener('click', () => {
                    if (dashboardManager && dashboardManager.loadModule) {
                        dashboardManager.loadModule('telehealth');
                        // Update active menu
                        document.querySelectorAll('.menu-item').forEach(item => {
                            item.classList.remove('active');
                            if (item.getAttribute('data-module') === 'telehealth') {
                                item.classList.add('active');
                            }
                        });
                    }
                });
            }
            
            // View all activities
            const viewAllActivities = this.container.querySelector('.view-all-activities');
            if (viewAllActivities) {
                viewAllActivities.addEventListener('click', (e) => {
                    e.preventDefault();
                    Notification.show('Fitur ini akan segera hadir', 'info');
                });
            }
        } catch (error) {
            console.error('Error setting up overview event listeners:', error);
        }
    }
}

// Dashboard Manager - Diperbaiki
class DashboardManager {
    constructor() {
        console.log('DashboardManager initializing...');
        this.currentModule = null;
        this.modules = new Map();
        this.init();
    }
    
    init() {
        try {
            console.log('Starting dashboard initialization...');
            this.checkAuth();
            this.loadUserData();
            this.setupEventListeners();
            this.initializeModules();
            this.loadModule('overview');
            console.log('DashboardManager initialized successfully');
        } catch (error) {
            console.error('Error initializing DashboardManager:', error);
            this.showErrorState();
        }
    }
    
    checkAuth() {
        try {
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            if (!currentUser) {
                console.warn('No user logged in, redirecting to login...');
                window.location.href = '../auth/login.html';
                return;
            }
            
            // Role-based access control
            const currentPage = window.location.pathname;
            const userRole = currentUser.role;
            
            if (currentPage.includes('admin.html') && userRole !== 'admin') {
                console.warn('Non-admin trying to access admin page, redirecting...');
                window.location.href = 'client.html';
            }
            
            if (currentPage.includes('client.html') && userRole !== 'client') {
                console.warn('Non-client trying to access client page, redirecting...');
                window.location.href = 'admin.html';
            }
            
            console.log('Auth check passed for user:', currentUser.name);
        } catch (error) {
            console.error('Error in auth check:', error);
            window.location.href = '../auth/login.html';
        }
    }
    
    loadUserData() {
        try {
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            if (currentUser) {
                // Update sidebar user info
                const userNameElement = document.querySelector('.user-name');
                const userRoleElement = document.querySelector('.user-role');
                const userAvatarElement = document.querySelector('.user-avatar');
                
                if (userNameElement) userNameElement.textContent = currentUser.name;
                if (userRoleElement) userRoleElement.textContent = 
                    currentUser.role === 'admin' ? 'Administrator' : 'Tenaga Medis';
                if (userAvatarElement) {
                    userAvatarElement.textContent = currentUser.name.charAt(0).toUpperCase();
                    if (currentUser.profile?.avatar) {
                        userAvatarElement.style.backgroundImage = `url(${currentUser.profile.avatar})`;
                        userAvatarElement.style.backgroundSize = 'cover';
                        userAvatarElement.textContent = '';
                    }
                }
                
                console.log('User data loaded:', currentUser.name);
            }
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    }
    
    setupEventListeners() {
        console.log('Setting up dashboard event listeners...');
        
        try {
            // Sidebar toggle for mobile
            const sidebarToggle = document.querySelector('.sidebar-toggle');
            if (sidebarToggle) {
                sidebarToggle.addEventListener('click', () => {
                    document.querySelector('.sidebar').classList.toggle('active');
                    console.log('Sidebar toggled');
                });
            }
            
            // Menu item clicks
            document.querySelectorAll('.menu-item').forEach(item => {
                item.addEventListener('click', (e) => {
                    if (item.hasAttribute('data-module')) {
                        e.preventDefault();
                        const moduleName = item.getAttribute('data-module');
                        console.log('Menu clicked:', moduleName);
                        this.loadModule(moduleName);
                        
                        // Update active menu item
                        document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
                        item.classList.add('active');
                    }
                });
            });
            
            // Logout button
            const logoutBtn = document.querySelector('.logout-btn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', () => {
                    if (confirm('Apakah Anda yakin ingin logout?')) {
                        AppState.logout();
                    }
                });
            }
            
            // Search functionality
            const searchInput = document.querySelector('.search-input');
            if (searchInput) {
                searchInput.addEventListener('input', (e) => {
                    this.handleSearch(e.target.value);
                });
            }
            
            // Close sidebar when clicking outside on mobile
            document.addEventListener('click', (e) => {
                const sidebar = document.querySelector('.sidebar');
                const sidebarToggle = document.querySelector('.sidebar-toggle');
                
                if (window.innerWidth <= 1024 && 
                    sidebar && sidebar.classList.contains('active') &&
                    !sidebar.contains(e.target) &&
                    (!sidebarToggle || !sidebarToggle.contains(e.target))) {
                    sidebar.classList.remove('active');
                }
            });
            
            console.log('Event listeners setup complete');
        } catch (error) {
            console.error('Error setting up event listeners:', error);
        }
    }
    
    initializeModules() {
        console.log('Initializing modules...');
        try {
            // Register all available modules
            this.registerModule('overview', new OverviewModule());
            
            // Schedule other modules to load asynchronously
            setTimeout(() => {
                this.registerModule('scheduling', new SchedulingModule());
                this.registerModule('patients', new PatientsModule());
                this.registerModule('telehealth', new TelehealthModule());
                this.registerModule('billing', new BillingModule());
                this.registerModule('templates', new TemplatesModule());
                console.log('All modules initialized');
            }, 100);
        } catch (error) {
            console.error('Error initializing modules:', error);
        }
    }
    
    registerModule(name, module) {
        try {
            this.modules.set(name, module);
            console.log(`Module registered: ${name}`);
        } catch (error) {
            console.error(`Error registering module ${name}:`, error);
        }
    }
    
    async loadModule(moduleName) {
        console.log(`Loading module: ${moduleName}`);
        
        try {
            // Unload current module
            if (this.currentModule && this.modules.has(this.currentModule)) {
                try {
                    await this.modules.get(this.currentModule).unload();
                    console.log(`Unloaded previous module: ${this.currentModule}`);
                } catch (error) {
                    console.warn(`Error unloading module ${this.currentModule}:`, error);
                }
            }
            
            // Load new module
            if (this.modules.has(moduleName)) {
                this.currentModule = moduleName;
                await this.modules.get(moduleName).load();
                
                // Update breadcrumb
                this.updateBreadcrumb(moduleName);
                
                console.log(`Module loaded successfully: ${moduleName}`);
            } else {
                console.error(`Module not found: ${moduleName}`);
                this.showModuleNotFound(moduleName);
            }
        } catch (error) {
            console.error(`Error loading module ${moduleName}:`, error);
            this.showErrorState();
        }
    }
    
    updateBreadcrumb(moduleName) {
        const breadcrumb = document.querySelector('.breadcrumb');
        if (!breadcrumb) return;
        
        try {
            const moduleTitles = {
                overview: 'Overview',
                scheduling: 'Penjadwalan',
                patients: 'Pasien',
                telehealth: 'Telehealth',
                billing: 'Penagihan',
                payments: 'Pembayaran',
                documents: 'Dokumen',
                templates: 'Template',
                settings: 'Pengaturan'
            };
            
            breadcrumb.innerHTML = `
                <a href="#" data-module="overview">Dashboard</a>
                <span class="separator">/</span>
                <span>${moduleTitles[moduleName] || moduleName}</span>
            `;
            
            // Make dashboard link clickable
            const dashboardLink = breadcrumb.querySelector('a');
            if (dashboardLink) {
                dashboardLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.loadModule('overview');
                    document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
                    document.querySelector('.menu-item[data-module="overview"]')?.classList.add('active');
                });
            }
        } catch (error) {
            console.error('Error updating breadcrumb:', error);
        }
    }
    
    handleSearch(query) {
        if (!query.trim()) return;
        
        console.log('Searching for:', query);
        // Implement search across modules
        // This is simplified for now
        Notification.show(`Mencari: ${query}`, 'info');
    }
    
    showModuleNotFound(moduleName) {
        const container = document.getElementById('module-content');
        if (container) {
            container.innerHTML = `
                <div class="module-not-found">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Module Tidak Ditemukan</h3>
                    <p>Module "${moduleName}" belum tersedia atau sedang dalam pengembangan.</p>
                    <button class="btn btn-primary" onclick="dashboardManager.loadModule('overview')">
                        Kembali ke Dashboard
                    </button>
                </div>
            `;
        }
    }
    
    showErrorState() {
        const container = document.getElementById('module-content');
        if (container) {
            container.innerHTML = `
                <div class="error-state">
                    <i class="fas fa-exclamation-circle"></i>
                    <h3>Terjadi Kesalahan</h3>
                    <p>Sistem mengalami masalah. Silakan refresh halaman atau coba lagi nanti.</p>
                    <div class="error-actions">
                        <button class="btn btn-primary" onclick="location.reload()">
                            <i class="fas fa-redo"></i> Refresh Halaman
                        </button>
                        <button class="btn btn-secondary" onclick="AppState.logout()">
                            <i class="fas fa-sign-out-alt"></i> Logout
                        </button>
                    </div>
                </div>
            `;
        }
    }
}

// Initialize dashboard when DOM is loaded
let dashboardManager;

document.addEventListener('DOMContentLoaded', () => {
    console.log('Dashboard DOM loaded, initializing manager...');
    try {
        dashboardManager = new DashboardManager();
        console.log('DashboardManager created successfully');
    } catch (error) {
        console.error('Failed to initialize DashboardManager:', error);
        
        // Show error state
        const container = document.getElementById('module-content');
        if (container) {
            container.innerHTML = `
                <div class="fatal-error">
                    <h2>⚠️ Sistem Error</h2>
                    <p>Gagal memuat dashboard. Silakan refresh halaman atau hubungi support.</p>
                    <button class="btn btn-primary" onclick="location.reload()">Refresh</button>
                </div>
            `;
        }
    }
});

// Add global error handler for dashboard
window.addEventListener('error', function(event) {
    console.error('Dashboard error caught:', event.error);
    Notification.show('Terjadi kesalahan dalam dashboard.', 'error');
});
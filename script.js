// script.js - Versi Diperbaiki

// Global Application State Manager
const AppState = {
    currentUser: null,
    isAuthenticated: false,
    userRole: null,
    
    init() {
        try {
            this.loadCurrentUser();
            this.setupEventListeners();
            console.log('AppState initialized successfully');
        } catch (error) {
            console.error('Error initializing AppState:', error);
        }
    },
    
    loadCurrentUser() {
        try {
            const userData = localStorage.getItem('currentUser');
            if (userData) {
                this.currentUser = JSON.parse(userData);
                this.isAuthenticated = true;
                this.userRole = this.currentUser?.role;
                console.log('Current user loaded:', this.currentUser?.name);
            } else {
                console.log('No current user found in localStorage');
            }
        } catch (error) {
            console.error('Error loading current user:', error);
            this.currentUser = null;
            this.isAuthenticated = false;
            this.userRole = null;
        }
    },
    
    saveCurrentUser(user) {
        try {
            this.currentUser = user;
            this.isAuthenticated = true;
            this.userRole = user.role;
            localStorage.setItem('currentUser', JSON.stringify(user));
            console.log('User saved to localStorage:', user.name);
        } catch (error) {
            console.error('Error saving current user:', error);
        }
    },
    
    logout() {
        try {
            const userName = this.currentUser?.name || 'User';
            this.currentUser = null;
            this.isAuthenticated = false;
            this.userRole = null;
            localStorage.removeItem('currentUser');
            console.log('User logged out:', userName);
            
            // Redirect to home page
            if (!window.location.pathname.includes('index.html')) {
                window.location.href = 'index.html';
            }
        } catch (error) {
            console.error('Error during logout:', error);
        }
    },
    
    setupEventListeners() {
        try {
            // Mobile menu toggle
            const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
            if (mobileMenuBtn) {
                mobileMenuBtn.addEventListener('click', () => {
                    const navLinks = document.querySelector('.nav-links');
                    const navAuth = document.querySelector('.nav-auth');
                    
                    if (navLinks && navAuth) {
                        const isDisplayed = navLinks.style.display === 'flex';
                        navLinks.style.display = isDisplayed ? 'none' : 'flex';
                        navAuth.style.display = isDisplayed ? 'none' : 'flex';
                        
                        if (!isDisplayed) {
                            navLinks.style.flexDirection = 'column';
                            navLinks.style.position = 'absolute';
                            navLinks.style.top = '100%';
                            navLinks.style.left = '0';
                            navLinks.style.right = '0';
                            navLinks.style.background = 'white';
                            navLinks.style.padding = '1rem';
                            navLinks.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
                            
                            navAuth.style.flexDirection = 'column';
                            navAuth.style.position = 'absolute';
                            navAuth.style.top = 'calc(100% + 200px)';
                            navAuth.style.left = '0';
                            navAuth.style.right = '0';
                            navAuth.style.background = 'white';
                            navAuth.style.padding = '1rem';
                            navAuth.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
                        }
                    }
                });
            }

            // Smooth scrolling for anchor links
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', function(e) {
                    e.preventDefault();
                    const targetId = this.getAttribute('href');
                    if (targetId === '#') return;
                    
                    const targetElement = document.querySelector(targetId);
                    if (targetElement) {
                        targetElement.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }
                });
            });
        } catch (error) {
            console.error('Error setting up event listeners:', error);
        }
    }
};

// LocalStorage Database Engine - Diperbaiki
const Database = {
    // Initialize default data if not exists
    init() {
        try {
            const schemas = {
                users: [],
                appointments: [],
                medicalRecords: [],
                billing: [],
                payments: [],
                telehealthSessions: [],
                reminders: [],
                templates: [],
                patients: [],
                forms: [],
                clinicalNotes: [],
                healthRecords: [],
                practiceSettings: [],
                notifications: [] // Added missing schema
            };
            
            Object.entries(schemas).forEach(([key, defaultValue]) => {
                if (!localStorage.getItem(key)) {
                    localStorage.setItem(key, JSON.stringify(defaultValue));
                    console.log(`Created schema: ${key}`);
                }
            });
            
            // Create default admin if no users exist
            const users = this.get('users');
            if (users.length === 0) {
                const defaultAdmin = {
                    id: this.generateId(),
                    name: 'Admin',
                    email: 'admin@medicare.ai',
                    password: this.hashPassword('admin123'),
                    role: 'admin',
                    createdAt: new Date().toISOString(),
                    profile: {
                        specialty: 'Administrator',
                        phone: '',
                        address: ''
                    }
                };
                
                const defaultClient = {
                    id: this.generateId(),
                    name: 'John Doe',
                    email: 'client@example.com',
                    password: this.hashPassword('client123'),
                    role: 'client',
                    createdAt: new Date().toISOString(),
                    profile: {
                        specialty: 'General Practitioner',
                        phone: '+6281234567890',
                        address: 'Jakarta, Indonesia'
                    }
                };
                
                users.push(defaultAdmin, defaultClient);
                this.save('users', users);
                console.log('Default users created');
            }
            
            console.log('Database initialized successfully');
            return true;
        } catch (error) {
            console.error('Error initializing database:', error);
            return false;
        }
    },
    
    // CRUD Operations
    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error(`Error getting data from ${key}:`, error);
            return [];
        }
    },
    
    save(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error(`Error saving data to ${key}:`, error);
            return false;
        }
    },
    
    insert(key, item) {
        try {
            const data = this.get(key);
            item.id = this.generateId();
            item.createdAt = new Date().toISOString();
            item.updatedAt = new Date().toISOString();
            data.push(item);
            this.save(key, data);
            console.log(`Item inserted into ${key}:`, item.id);
            return item;
        } catch (error) {
            console.error(`Error inserting into ${key}:`, error);
            return null;
        }
    },
    
    update(key, id, updates) {
        try {
            const data = this.get(key);
            const index = data.findIndex(item => item.id === id);
            if (index !== -1) {
                updates.updatedAt = new Date().toISOString();
                data[index] = { ...data[index], ...updates };
                this.save(key, data);
                console.log(`Item updated in ${key}:`, id);
                return data[index];
            }
            console.warn(`Item not found in ${key}:`, id);
            return null;
        } catch (error) {
            console.error(`Error updating ${key}:`, error);
            return null;
        }
    },
    
    delete(key, id) {
        try {
            const data = this.get(key);
            const initialLength = data.length;
            const filtered = data.filter(item => item.id !== id);
            this.save(key, filtered);
            const deleted = initialLength > filtered.length;
            if (deleted) {
                console.log(`Item deleted from ${key}:`, id);
            }
            return deleted;
        } catch (error) {
            console.error(`Error deleting from ${key}:`, error);
            return false;
        }
    },
    
    // Helper Methods
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },
    
    hashPassword(password) {
        // Simple hash for demo purposes
        // In production, use proper hashing like bcrypt
        try {
            return btoa(password);
        } catch (error) {
            console.error('Error hashing password:', error);
            return password; // Fallback
        }
    },
    
    validatePassword(inputPassword, storedHash) {
        try {
            return btoa(inputPassword) === storedHash;
        } catch (error) {
            console.error('Error validating password:', error);
            return false;
        }
    },
    
    // Query Methods
    find(key, predicate) {
        try {
            const data = this.get(key);
            return data.find(predicate);
        } catch (error) {
            console.error(`Error finding in ${key}:`, error);
            return null;
        }
    },
    
    filter(key, predicate) {
        try {
            const data = this.get(key);
            return data.filter(predicate);
        } catch (error) {
            console.error(`Error filtering ${key}:`, error);
            return [];
        }
    },
    
    // Data Export/Import
    exportData() {
        try {
            const allData = {};
            Object.keys(localStorage).forEach(key => {
                if (!key.startsWith('_')) {
                    allData[key] = JSON.parse(localStorage.getItem(key));
                }
            });
            return JSON.stringify(allData, null, 2);
        } catch (error) {
            console.error('Error exporting data:', error);
            return '{}';
        }
    },
    
    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            Object.entries(data).forEach(([key, value]) => {
                localStorage.setItem(key, JSON.stringify(value));
            });
            console.log('Data imported successfully');
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }
};

// Form Validation Utilities
const FormValidator = {
    patterns: {
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        phone: /^[\+]?[0-9\s\-\(\)]{10,}$/,
        password: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/,
        date: /^\d{4}-\d{2}-\d{2}$/,
        time: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
    },
    
    validate(formData, rules) {
        try {
            const errors = {};
            
            Object.entries(rules).forEach(([field, rule]) => {
                const value = formData[field];
                
                if (rule.required && (!value || value.toString().trim() === '')) {
                    errors[field] = rule.requiredMessage || `${field} is required`;
                    return;
                }
                
                if (value && value.toString().trim() !== '') {
                    if (rule.pattern && !this.patterns[rule.pattern].test(value)) {
                        errors[field] = rule.patternMessage || `${field} is invalid`;
                    }
                    
                    if (rule.minLength && value.length < rule.minLength) {
                        errors[field] = rule.minLengthMessage || `${field} must be at least ${rule.minLength} characters`;
                    }
                    
                    if (rule.maxLength && value.length > rule.maxLength) {
                        errors[field] = rule.maxLengthMessage || `${field} must be at most ${rule.maxLength} characters`;
                    }
                    
                    if (rule.custom && !rule.custom(value)) {
                        errors[field] = rule.customMessage || `${field} validation failed`;
                    }
                }
            });
            
            return {
                isValid: Object.keys(errors).length === 0,
                errors
            };
        } catch (error) {
            console.error('Error in form validation:', error);
            return {
                isValid: false,
                errors: { general: 'Validation error occurred' }
            };
        }
    },
    
    showErrors(formElement, errors) {
        try {
            // Clear previous errors
            this.clearErrors(formElement);
            
            // Show new errors
            Object.entries(errors).forEach(([field, message]) => {
                const input = formElement.querySelector(`[name="${field}"]`);
                if (input) {
                    const errorDiv = document.createElement('div');
                    errorDiv.className = 'error-message';
                    errorDiv.textContent = message;
                    errorDiv.style.color = 'var(--danger-color)';
                    errorDiv.style.fontSize = '0.875rem';
                    errorDiv.style.marginTop = '0.25rem';
                    
                    input.parentNode.appendChild(errorDiv);
                    input.style.borderColor = 'var(--danger-color)';
                }
            });
        } catch (error) {
            console.error('Error showing form errors:', error);
        }
    },
    
    clearErrors(formElement) {
        try {
            formElement.querySelectorAll('.error-message').forEach(el => el.remove());
            formElement.querySelectorAll('input, select, textarea').forEach(input => {
                input.style.borderColor = '';
            });
        } catch (error) {
            console.error('Error clearing form errors:', error);
        }
    }
};

// Date and Time Utilities
const DateTimeUtils = {
    formatDate(date, format = 'id-ID') {
        try {
            const d = new Date(date);
            if (isNaN(d.getTime())) return 'Invalid Date';
            return d.toLocaleDateString(format, {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch (error) {
            console.error('Error formatting date:', error);
            return date;
        }
    },
    
    formatTime(date, format = 'id-ID') {
        try {
            const d = new Date(date);
            if (isNaN(d.getTime())) return 'Invalid Time';
            return d.toLocaleTimeString(format, {
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            console.error('Error formatting time:', error);
            return date;
        }
    },
    
    formatDateTime(date, format = 'id-ID') {
        try {
            return `${this.formatDate(date, format)} ${this.formatTime(date, format)}`;
        } catch (error) {
            console.error('Error formatting datetime:', error);
            return date;
        }
    },
    
    addDays(date, days) {
        try {
            const result = new Date(date);
            result.setDate(result.getDate() + days);
            return result;
        } catch (error) {
            console.error('Error adding days:', error);
            return date;
        }
    },
    
    isToday(date) {
        try {
            const today = new Date();
            const checkDate = new Date(date);
            if (isNaN(checkDate.getTime())) return false;
            return today.toDateString() === checkDate.toDateString();
        } catch (error) {
            console.error('Error checking if today:', error);
            return false;
        }
    },
    
    isPast(date) {
        try {
            return new Date(date) < new Date();
        } catch (error) {
            console.error('Error checking if past:', error);
            return false;
        }
    },
    
    isFuture(date) {
        try {
            return new Date(date) > new Date();
        } catch (error) {
            console.error('Error checking if future:', error);
            return false;
        }
    }
};

// UI Notification System
const Notification = {
    show(message, type = 'info', duration = 5000) {
        try {
            const container = document.getElementById('notification-container') || this.createContainer();
            
            const notification = document.createElement('div');
            notification.className = `notification notification-${type}`;
            notification.innerHTML = `
                <div class="notification-icon">
                    <i class="fas fa-${this.getIcon(type)}"></i>
                </div>
                <div class="notification-content">${message}</div>
                <button class="notification-close">
                    <i class="fas fa-times"></i>
                </button>
            `;
            
            container.appendChild(notification);
            
            // Auto remove after duration
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, duration);
            
            // Close button
            notification.querySelector('.notification-close').addEventListener('click', () => {
                notification.remove();
            });
            
            return notification;
        } catch (error) {
            console.error('Error showing notification:', error);
            // Fallback to alert for critical errors
            if (type === 'error') {
                alert(`Error: ${message}`);
            }
            return null;
        }
    },
    
    createContainer() {
        try {
            const container = document.createElement('div');
            container.id = 'notification-container';
            container.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 9999;
                display: flex;
                flex-direction: column;
                gap: 10px;
            `;
            document.body.appendChild(container);
            return container;
        } catch (error) {
            console.error('Error creating notification container:', error);
            return null;
        }
    },
    
    getIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded - Initializing MediCare AI');
    
    try {
        // Initialize database
        Database.init();
        
        // Initialize app state
        AppState.init();
        
        // Check if user is logged in for protected pages
        const currentPath = window.location.pathname;
        const isDashboardPage = currentPath.includes('dashboard');
        const isAuthPage = currentPath.includes('auth');
        
        if (isDashboardPage && !AppState.isAuthenticated) {
            console.log('Redirecting to login (dashboard access without auth)');
            window.location.href = '../auth/login.html';
            return;
        }
        
        if (isAuthPage && AppState.isAuthenticated) {
            console.log('Redirecting to dashboard (already authenticated)');
            const redirectTo = AppState.userRole === 'admin' ? '../dashboard/admin.html' : '../dashboard/client.html';
            window.location.href = redirectTo;
            return;
        }
        
        console.log('MediCare AI initialized successfully');
    } catch (error) {
        console.error('Error during application initialization:', error);
        Notification.show('Application initialization error. Please refresh the page.', 'error');
    }
});

// Global error handler
window.addEventListener('error', function(event) {
    console.error('Global error caught:', event.error);
    Notification.show('An unexpected error occurred. Please check console for details.', 'error');
});

// Unhandled promise rejection handler
window.addEventListener('unhandledrejection', function(event) {
    console.error('Unhandled promise rejection:', event.reason);
    Notification.show('An async operation failed. Please check console for details.', 'error');
});
// auth/auth.js - Versi Diperbaiki dengan FormValidator

// Form Validation Utilities for Auth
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

// Notification System for Auth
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

// Simple Database utilities for auth
const Database = {
    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error(`Error getting data from ${key}:`, error);
            return [];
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
            return item;
        } catch (error) {
            console.error(`Error inserting into ${key}:`, error);
            return null;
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
    
    find(key, predicate) {
        try {
            const data = this.get(key);
            return data.find(predicate);
        } catch (error) {
            console.error(`Error finding in ${key}:`, error);
            return null;
        }
    },
    
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },
    
    hashPassword(password) {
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
    }
};

// AppState for auth
const AppState = {
    saveCurrentUser(user) {
        try {
            localStorage.setItem('currentUser', JSON.stringify(user));
            return true;
        } catch (error) {
            console.error('Error saving current user:', error);
            return false;
        }
    },
    
    logout() {
        try {
            localStorage.removeItem('currentUser');
            return true;
        } catch (error) {
            console.error('Error during logout:', error);
            return false;
        }
    }
};

// AuthManager Class
class AuthManager {
    constructor() {
        console.log('AuthManager initialized');
        this.init();
    }
    
    init() {
        try {
            this.setupEventListeners();
            this.checkRedirect();
            console.log('AuthManager setup complete');
        } catch (error) {
            console.error('Error initializing AuthManager:', error);
        }
    }
    
    setupEventListeners() {
        try {
            // Login form
            const loginForm = document.getElementById('loginForm');
            if (loginForm) {
                loginForm.addEventListener('submit', (e) => this.handleLogin(e));
                
                // Toggle password visibility
                const togglePassword = document.getElementById('togglePassword');
                if (togglePassword) {
                    togglePassword.addEventListener('click', () => {
                        const passwordInput = document.getElementById('password');
                        if (passwordInput) {
                            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                            passwordInput.setAttribute('type', type);
                            togglePassword.innerHTML = type === 'password' ? 
                                '<i class="fas fa-eye"></i>' : 
                                '<i class="fas fa-eye-slash"></i>';
                        }
                    });
                }
            }
            
            // Register form
            const registerForm = document.getElementById('registerForm');
            if (registerForm) {
                registerForm.addEventListener('submit', (e) => this.handleRegister(e));
                
                // Toggle password visibility
                const togglePassword = document.getElementById('togglePassword');
                if (togglePassword) {
                    togglePassword.addEventListener('click', () => {
                        const passwordInput = document.getElementById('password');
                        if (passwordInput) {
                            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                            passwordInput.setAttribute('type', type);
                            togglePassword.innerHTML = type === 'password' ? 
                                '<i class="fas fa-eye"></i>' : 
                                '<i class="fas fa-eye-slash"></i>';
                        }
                    });
                }
            }
            
            console.log('Auth event listeners setup complete');
        } catch (error) {
            console.error('Error setting up auth event listeners:', error);
        }
    }
    
    checkRedirect() {
        try {
            // If user is already logged in, redirect to appropriate dashboard
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
            if (currentUser) {
                const redirectTo = currentUser.role === 'admin' ? 
                    '../dashboard/admin.html' : 
                    '../dashboard/client.html';
                console.log('User already logged in, redirecting to:', redirectTo);
                window.location.href = redirectTo;
            } else {
                console.log('No user logged in, staying on auth page');
            }
        } catch (error) {
            console.error('Error in checkRedirect:', error);
        }
    }
    
    async handleLogin(e) {
        e.preventDefault();
        console.log('Login attempt initiated');
        
        const form = e.target;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Validate form
        const validationRules = {
            email: {
                required: true,
                pattern: 'email',
                patternMessage: 'Email tidak valid'
            },
            password: {
                required: true,
                minLength: 6,
                minLengthMessage: 'Password minimal 6 karakter'
            }
        };
        
        const validation = FormValidator.validate(data, validationRules);
        
        if (!validation.isValid) {
            FormValidator.showErrors(form, validation.errors);
            console.log('Login validation failed:', validation.errors);
            return;
        }
        
        // Clear any previous errors
        FormValidator.clearErrors(form);
        
        try {
            // Find user in database
            const users = Database.get('users');
            const user = users.find(u => u.email === data.email);
            
            if (!user) {
                console.log('Login failed: User not found for email:', data.email);
                Notification.show('Email tidak ditemukan', 'error');
                return;
            }
            
            // Verify password
            if (!Database.validatePassword(data.password, user.password)) {
                console.log('Login failed: Invalid password for user:', user.email);
                Notification.show('Password salah', 'error');
                return;
            }
            
            // Create user session (remove password for security)
            const { password, ...userSession } = user;
            AppState.saveCurrentUser(userSession);
            
            console.log('Login successful for user:', user.name);
            Notification.show('Login berhasil! Mengalihkan...', 'success');
            
            // Redirect based on role
            setTimeout(() => {
                const redirectTo = user.role === 'admin' ? 
                    '../dashboard/admin.html' : 
                    '../dashboard/client.html';
                console.log('Redirecting to:', redirectTo);
                window.location.href = redirectTo;
            }, 1500);
            
        } catch (error) {
            console.error('Error during login process:', error);
            Notification.show('Terjadi kesalahan saat login. Silakan coba lagi.', 'error');
        }
    }
    
    async handleRegister(e) {
        e.preventDefault();
        console.log('Registration attempt initiated');
        
        const form = e.target;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Validate form
        const validationRules = {
            name: {
                required: true,
                minLength: 3,
                minLengthMessage: 'Nama minimal 3 karakter'
            },
            email: {
                required: true,
                pattern: 'email',
                patternMessage: 'Email tidak valid'
            },
            password: {
                required: true,
                minLength: 8,
                minLengthMessage: 'Password minimal 8 karakter',
                custom: (value) => /^(?=.*[A-Za-z])(?=.*\d)/.test(value),
                customMessage: 'Password harus mengandung huruf dan angka'
            },
            confirmPassword: {
                required: true,
                custom: (value) => value === formData.get('password'),
                customMessage: 'Password tidak cocok'
            },
            role: {
                required: true
            },
            terms: {
                required: true,
                requiredMessage: 'Anda harus menyetujui syarat dan ketentuan'
            }
        };
        
        const validation = FormValidator.validate(data, validationRules);
        
        if (!validation.isValid) {
            FormValidator.showErrors(form, validation.errors);
            console.log('Registration validation failed:', validation.errors);
            return;
        }
        
        // Clear any previous errors
        FormValidator.clearErrors(form);
        
        try {
            // Check if email already exists
            const users = Database.get('users');
            const existingUser = users.find(u => u.email === data.email);
            
            if (existingUser) {
                console.log('Registration failed: Email already exists:', data.email);
                Notification.show('Email sudah terdaftar', 'error');
                return;
            }
            
            // Create new user
            const newUser = {
                name: data.name,
                email: data.email,
                password: Database.hashPassword(data.password),
                role: data.role,
                createdAt: new Date().toISOString(),
                profile: {
                    specialty: '',
                    phone: '',
                    address: '',
                    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name)}&background=${data.role === 'admin' ? '2563eb' : '10b981'}&color=fff`
                },
                settings: {
                    notifications: true,
                    emailUpdates: true,
                    theme: 'light'
                }
            };
            
            // Save user to database
            const savedUser = Database.insert('users', newUser);
            
            if (!savedUser) {
                throw new Error('Failed to save user to database');
            }
            
            // Create user session (remove password for security)
            const { password, ...userSession } = savedUser;
            AppState.saveCurrentUser(userSession);
            
            console.log('Registration successful for user:', savedUser.name);
            Notification.show('Pendaftaran berhasil! Mengalihkan...', 'success');
            
            // Redirect based on role
            setTimeout(() => {
                const redirectTo = data.role === 'admin' ? 
                    '../dashboard/admin.html' : 
                    '../dashboard/client.html';
                console.log('Redirecting to:', redirectTo);
                window.location.href = redirectTo;
            }, 1500);
            
        } catch (error) {
            console.error('Error during registration process:', error);
            Notification.show('Terjadi kesalahan saat pendaftaran. Silakan coba lagi.', 'error');
        }
    }
    
    logout() {
        try {
            AppState.logout();
            Notification.show('Anda telah logout', 'info');
        } catch (error) {
            console.error('Error during logout:', error);
            Notification.show('Terjadi kesalahan saat logout', 'error');
        }
    }
}

// Initialize auth manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('Auth page loaded, initializing AuthManager');
    try {
        // Initialize default data if needed
        this.initializeDefaultData();
        new AuthManager();
    } catch (error) {
        console.error('Failed to initialize AuthManager:', error);
        Notification.show('Gagal menginisialisasi sistem autentikasi', 'error');
    }
});

// Initialize default users if not exist
function initializeDefaultData() {
    try {
        const users = Database.get('users');
        if (users.length === 0) {
            console.log('Creating default users...');
            
            const defaultAdmin = {
                name: 'Admin',
                email: 'admin@medicare.ai',
                password: Database.hashPassword('admin123'),
                role: 'admin',
                createdAt: new Date().toISOString(),
                profile: {
                    specialty: 'Administrator',
                    phone: '',
                    address: ''
                }
            };
            
            const defaultClient = {
                name: 'John Doe',
                email: 'client@example.com',
                password: Database.hashPassword('client123'),
                role: 'client',
                createdAt: new Date().toISOString(),
                profile: {
                    specialty: 'General Practitioner',
                    phone: '+6281234567890',
                    address: 'Jakarta, Indonesia'
                }
            };
            
            Database.insert('users', defaultAdmin);
            Database.insert('users', defaultClient);
            
            console.log('Default users created successfully');
        } else {
            console.log('Users already exist:', users.length);
        }
    } catch (error) {
        console.error('Error initializing default data:', error);
    }
}
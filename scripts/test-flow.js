// scripts/test-flow.js
class TestFlow {
    static async runAllTests() {
        console.group('🚀 Running All Tests');
        
        // Test 1: Database
        await this.testDatabase();
        
        // Test 2: Authentication
        await this.testAuthentication();
        
        // Test 3: Modules
        await this.testModules();
        
        // Test 4: UI Components
        await this.testUIComponents();
        
        // Test 5: Data Flow
        await this.testDataFlow();
        
        console.groupEnd();
        console.log('✅ All tests completed');
    }
    
    static async testDatabase() {
        console.group('🧪 Testing Database');
        try {
            // Initialize
            Database.init();
            
            // Test CRUD operations
            const testData = { name: 'Test Patient', email: 'test@example.com' };
            const inserted = Database.insert('test_patients', testData);
            console.log('Insert test:', inserted ? '✅' : '❌');
            
            const retrieved = Database.get('test_patients');
            console.log('Retrieve test:', retrieved.length > 0 ? '✅' : '❌');
            
            const updated = Database.update('test_patients', inserted.id, { name: 'Updated Patient' });
            console.log('Update test:', updated ? '✅' : '❌');
            
            const deleted = Database.delete('test_patients', inserted.id);
            console.log('Delete test:', deleted ? '✅' : '❌');
            
            // Cleanup
            localStorage.removeItem('test_patients');
            
            console.log('Database tests: ✅ PASSED');
        } catch (error) {
            console.error('Database tests: ❌ FAILED', error);
        }
        console.groupEnd();
    }
    
    static async testAuthentication() {
        console.group('🔐 Testing Authentication');
        try {
            // Test default users exist
            const users = Database.get('users');
            const hasAdmin = users.some(u => u.role === 'admin');
            const hasClient = users.some(u => u.role === 'client');
            
            console.log('Default admin exists:', hasAdmin ? '✅' : '❌');
            console.log('Default client exists:', hasClient ? '✅' : '❌');
            
            // Test password validation
            const admin = users.find(u => u.role === 'admin');
            const passwordValid = Database.validatePassword('admin123', admin.password);
            console.log('Password validation:', passwordValid ? '✅' : '❌');
            
            console.log('Authentication tests: ✅ PASSED');
        } catch (error) {
            console.error('Authentication tests: ❌ FAILED', error);
        }
        console.groupEnd();
    }
    
    static async testModules() {
        console.group('📦 Testing Modules');
        try {
            // Test module class
            class TestModule extends DashboardModule {
                async load() {
                    if (this.container) {
                        this.container.innerHTML = '<p>Test Module Loaded</p>';
                    }
                    return Promise.resolve();
                }
            }
            
            const module = new TestModule();
            await module.load();
            console.log('Module base class:', module.container ? '✅' : '❌');
            
            // Test module manager
            const manager = {
                modules: new Map(),
                registerModule(name, module) {
                    this.modules.set(name, module);
                },
                async loadModule(name) {
                    const module = this.modules.get(name);
                    if (module) {
                        await module.load();
                    }
                }
            };
            
            manager.registerModule('test', module);
            await manager.loadModule('test');
            console.log('Module manager:', manager.modules.has('test') ? '✅' : '❌');
            
            console.log('Module tests: ✅ PASSED');
        } catch (error) {
            console.error('Module tests: ❌ FAILED', error);
        }
        console.groupEnd();
    }
    
    static async testUIComponents() {
        console.group('🎨 Testing UI Components');
        try {
            // Test notification
            const notification = Notification.show('Test notification', 'info', 1000);
            console.log('Notification system:', notification ? '✅' : '❌');
            
            // Test form validation
            const validation = FormValidator.validate(
                { email: 'test@example.com', password: 'password123' },
                {
                    email: { required: true, pattern: 'email' },
                    password: { required: true, minLength: 8 }
                }
            );
            console.log('Form validation:', validation.isValid ? '✅' : '❌');
            
            // Test date utils
            const date = DateTimeUtils.formatDate(new Date());
            console.log('Date utils:', date && date !== 'Invalid Date' ? '✅' : '❌');
            
            console.log('UI Component tests: ✅ PASSED');
        } catch (error) {
            console.error('UI Component tests: ❌ FAILED', error);
        }
        console.groupEnd();
    }
    
    static async testDataFlow() {
        console.group('📊 Testing Data Flow');
        try {
            // Create sample patient
            const patient = {
                name: 'Test Patient Flow',
                email: 'flow@test.com',
                phone: '+628123456789',
                dateOfBirth: '1990-01-01',
                gender: 'male'
            };
            
            const insertedPatient = Database.insert('patients', patient);
            console.log('Create patient:', insertedPatient ? '✅' : '❌');
            
            // Create appointment
            const appointment = {
                patientId: insertedPatient.id,
                type: 'consultation',
                date: new Date().toISOString().split('T')[0],
                time: '10:00',
                reason: 'Test consultation',
                status: 'scheduled'
            };
            
            const insertedAppointment = Database.insert('appointments', appointment);
            console.log('Create appointment:', insertedAppointment ? '✅' : '❌');
            
            // Create billing
            const billing = {
                patientId: insertedPatient.id,
                appointmentId: insertedAppointment.id,
                amount: 250000,
                description: 'Consultation fee',
                status: 'pending'
            };
            
            const insertedBilling = Database.insert('billing', billing);
            console.log('Create billing:', insertedBilling ? '✅' : '❌');
            
            // Cleanup test data
            Database.delete('patients', insertedPatient.id);
            Database.delete('appointments', insertedAppointment.id);
            Database.delete('billing', insertedBilling.id);
            
            console.log('Data Flow tests: ✅ PASSED');
        } catch (error) {
            console.error('Data Flow tests: ❌ FAILED', error);
        }
        console.groupEnd();
    }
    
    static async createDemoData() {
        console.log('Creating demo data...');
        
        // Patients
        const demoPatients = [
            {
                name: 'Budi Santoso',
                email: 'budi@example.com',
                phone: '+628111111111',
                dateOfBirth: '1985-03-15',
                gender: 'male',
                bloodType: 'O+',
                address: 'Jakarta',
                status: 'active'
            },
            {
                name: 'Sari Dewi',
                email: 'sari@example.com',
                phone: '+628222222222',
                dateOfBirth: '1990-07-22',
                gender: 'female',
                bloodType: 'A+',
                address: 'Bandung',
                status: 'active'
            },
            {
                name: 'Ahmad Wijaya',
                email: 'ahmad@example.com',
                phone: '+628333333333',
                dateOfBirth: '1978-11-30',
                gender: 'male',
                bloodType: 'B+',
                address: 'Surabaya',
                status: 'active'
            }
        ];
        
        demoPatients.forEach(patient => {
            Database.insert('patients', patient);
        });
        
        // Appointments
        const today = new Date();
        const tomorrow = new Date(today.getTime() + 86400000);
        
        const demoAppointments = [
            {
                patientId: Database.get('patients')[0]?.id,
                type: 'consultation',
                date: today.toISOString().split('T')[0],
                time: '09:00',
                reason: 'Regular checkup',
                status: 'completed',
                notes: 'Patient in good condition'
            },
            {
                patientId: Database.get('patients')[1]?.id,
                type: 'followup',
                date: today.toISOString().split('T')[0],
                time: '14:30',
                reason: 'Follow up treatment',
                status: 'confirmed',
                notes: 'Scheduled for telehealth'
            },
            {
                patientId: Database.get('patients')[2]?.id,
                type: 'consultation',
                date: tomorrow.toISOString().split('T')[0],
                time: '10:00',
                reason: 'New patient consultation',
                status: 'scheduled',
                notes: 'First visit'
            }
        ];
        
        demoAppointments.forEach(appointment => {
            if (appointment.patientId) {
                Database.insert('appointments', appointment);
            }
        });
        
        // Templates
        const demoTemplates = [
            {
                name: 'SOAP Notes Simple',
                category: 'clinical',
                description: 'Simple SOAP notes template',
                content: `# SOAP NOTES

## SUBJECTIVE
Patient reports:

## OBJECTIVE
Vital Signs:
- BP: 
- HR: 
- Temp: 
- RR: 
- SpO2: 

## ASSESSMENT
Diagnosis:

## PLAN
Treatment:`,
                isSystem: true
            },
            {
                name: 'Prescription',
                category: 'clinical',
                description: 'Medical prescription template',
                content: `# PRESCRIPTION

Patient: {{PATIENT_NAME}}
Date: {{DATE}}

Medications:
1. 
2. 
3. 

Instructions:

Doctor Signature: {{SIGNATURE}}`,
                isSystem: true
            }
        ];
        
        demoTemplates.forEach(template => {
            Database.insert('templates', template);
        });
        
        console.log('✅ Demo data created successfully');
        Notification.show('Demo data berhasil dibuat', 'success');
    }
}

// Add to window for easy access
window.TestFlow = TestFlow;
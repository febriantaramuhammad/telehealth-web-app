// Seed Data Generator
const SeedData = {
    generateInitialData() {
        console.log('Generating initial data...');
        
        // Check if data already exists
        const hasData = Database.get('patients').length > 2; // More than default users
        
        if (hasData) {
            console.log('Data already exists, skipping seed');
            return;
        }
        
        // Generate sample patients
        this.generatePatients();
        
        // Generate sample appointments
        this.generateAppointments();
        
        // Generate sample medical records
        this.generateMedicalRecords();
        
        // Generate sample billing data
        this.generateBillingData();
        
        // Generate sample telehealth sessions
        this.generateTelehealthSessions();
        
        // Generate sample templates
        this.generateTemplates();
        
        console.log('Initial data generated successfully');
        Notification.show('Sample data telah dimuat', 'success');
    },
    
    generatePatients() {
        const samplePatients = [
            {
                name: 'Budi Santoso',
                email: 'budi@example.com',
                phone: '+628123456789',
                dateOfBirth: '1985-03-15',
                gender: 'male',
                bloodType: 'O+',
                address: 'Jl. Sudirman No. 123, Jakarta',
                city: 'Jakarta',
                zipCode: '10210',
                emergencyName: 'Sari Dewi',
                emergencyPhone: '+628987654321',
                emergencyRelation: 'Istri',
                insuranceProvider: 'BPJS',
                insuranceNumber: 'BPJS123456789',
                insuranceValidity: '2024-12-31',
                insuranceType: 'bpjs',
                medicalHistory: [
                    {
                        condition: 'Hypertension',
                        diagnosedDate: '2020-01-15',
                        status: 'managed'
                    },
                    {
                        condition: 'Diabetes Type 2',
                        diagnosedDate: '2019-06-20',
                        status: 'managed'
                    }
                ],
                allergies: [
                    { name: 'Penicillin', severity: 'severe' },
                    { name: 'Sulfa Drugs', severity: 'moderate' }
                ],
                medications: [
                    {
                        name: 'Lisinopril',
                        dosage: '10mg',
                        frequency: 'Once daily'
                    },
                    {
                        name: 'Metformin',
                        dosage: '500mg',
                        frequency: 'Twice daily'
                    }
                ],
                status: 'active',
                createdAt: '2023-11-15T08:30:00Z'
            },
            {
                name: 'Sari Dewi',
                email: 'sari@example.com',
                phone: '+628234567890',
                dateOfBirth: '1988-07-22',
                gender: 'female',
                bloodType: 'A+',
                address: 'Jl. Thamrin No. 45, Jakarta',
                city: 'Jakarta',
                zipCode: '10230',
                emergencyName: 'Budi Santoso',
                emergencyPhone: '+628123456789',
                emergencyRelation: 'Suami',
                insuranceProvider: 'Prudential',
                insuranceNumber: 'PRU987654321',
                insuranceValidity: '2024-06-30',
                insuranceType: 'private',
                medicalHistory: [
                    {
                        condition: 'Asthma',
                        diagnosedDate: '2015-03-10',
                        status: 'managed'
                    }
                ],
                allergies: [
                    { name: 'Dust', severity: 'moderate' },
                    { name: 'Pollen', severity: 'mild' }
                ],
                medications: [
                    {
                        name: 'Albuterol Inhaler',
                        dosage: '90mcg',
                        frequency: 'As needed'
                    }
                ],
                status: 'active',
                createdAt: '2023-12-01T10:15:00Z'
            },
            // Add more sample patients...
        ];
        
        samplePatients.forEach(patient => {
            patient.id = Database.generateId();
            Database.insert('patients', patient);
        });
    },
    
    generateAppointments() {
        const patients = Database.get('patients');
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        
        if (patients.length < 2) return;
        
        const today = new Date();
        const sampleAppointments = [
            {
                patientId: patients[0].id,
                providerId: currentUser.id,
                type: 'consultation',
                date: today.toISOString().split('T')[0],
                time: '09:00',
                duration: 30,
                reason: 'Follow up hypertension',
                notes: 'Check blood pressure, review medication',
                status: 'completed',
                mode: 'in-person',
                createdAt: new Date(today.getTime() - 86400000).toISOString() // Yesterday
            },
            {
                patientId: patients[1].id,
                providerId: currentUser.id,
                type: 'consultation',
                date: today.toISOString().split('T')[0],
                time: '10:30',
                duration: 45,
                reason: 'Asthma checkup',
                notes: 'Review inhaler technique, check lung function',
                status: 'confirmed',
                mode: 'telehealth',
                createdAt: new Date(today.getTime() - 43200000).toISOString() // 12 hours ago
            },
            {
                patientId: patients[0].id,
                providerId: currentUser.id,
                type: 'followup',
                date: new Date(today.getTime() + 86400000).toISOString().split('T')[0], // Tomorrow
                time: '14:00',
                duration: 30,
                reason: 'Diabetes management',
                notes: 'Review blood sugar logs',
                status: 'scheduled',
                mode: 'telehealth',
                createdAt: new Date().toISOString()
            }
        ];
        
        sampleAppointments.forEach(appointment => {
            appointment.id = Database.generateId();
            Database.insert('appointments', appointment);
        });
    },
    
    generateMedicalRecords() {
        const patients = Database.get('patients');
        const appointments = Database.get('appointments');
        
        if (patients.length < 1 || appointments.length < 1) return;
        
        const sampleRecords = [
            {
                patientId: patients[0].id,
                appointmentId: appointments[0].id,
                date: new Date().toISOString().split('T')[0],
                type: 'consultation',
                subjective: 'Patient reports feeling well, BP controlled at home',
                objective: 'BP: 130/85, HR: 72, Temp: 36.5°C',
                assessment: 'Hypertension well controlled',
                plan: 'Continue current medication, follow up in 3 months',
                prescriptions: [
                    {
                        medication: 'Lisinopril',
                        dosage: '10mg',
                        frequency: 'Once daily',
                        duration: '90 days'
                    }
                ],
                followUp: new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
                createdAt: new Date().toISOString()
            }
        ];
        
        sampleRecords.forEach(record => {
            record.id = Database.generateId();
            Database.insert('medicalRecords', record);
        });
    },
    
    generateBillingData() {
        const patients = Database.get('patients');
        const appointments = Database.get('appointments');
        
        if (patients.length < 1 || appointments.length < 1) return;
        
        const sampleBilling = [
            {
                patientId: patients[0].id,
                appointmentId: appointments[0].id,
                invoiceNumber: 'INV-2024-001',
                amount: 250000,
                description: 'Consultation fee',
                status: 'paid',
                paymentMethod: 'credit_card',
                paidAt: new Date().toISOString(),
                createdAt: new Date().toISOString()
            },
            {
                patientId: patients[1].id,
                appointmentId: appointments[1].id,
                invoiceNumber: 'INV-2024-002',
                amount: 300000,
                description: 'Telehealth consultation',
                status: 'unpaid',
                paymentMethod: null,
                paidAt: null,
                createdAt: new Date().toISOString()
            }
        ];
        
        sampleBilling.forEach(bill => {
            bill.id = Database.generateId();
            Database.insert('billing', bill);
        });
    },
    
    generateTelehealthSessions() {
        const patients = Database.get('patients');
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        
        if (patients.length < 2) return;
        
        const sampleSessions = [
            {
                patientId: patients[1].id,
                providerId: currentUser.id,
                reason: 'Asthma follow up',
                type: 'consultation',
                duration: 45,
                recordSession: true,
                status: 'completed',
                sessionCode: 'ABC123',
                scheduledAt: new Date(Date.now() - 86400000).toISOString(),
                startedAt: new Date(Date.now() - 86400000 + 3600000).toISOString(),
                endedAt: new Date(Date.now() - 86400000 + 3900000).toISOString(),
                notes: 'Patient demonstrating proper inhaler technique. Lung sounds clear.',
                createdAt: new Date(Date.now() - 2 * 86400000).toISOString()
            }
        ];
        
        sampleSessions.forEach(session => {
            session.id = Database.generateId();
            Database.insert('telehealthSessions', session);
        });
    },
    
    generateTemplates() {
        const templates = [
            {
                id: 'template-soap',
                name: 'SOAP Notes',
                category: 'clinical',
                description: 'Standard SOAP documentation template',
                content: `# SOAP Notes

## Subjective
Patient reports: 

## Objective
Vital Signs:
- BP: 
- HR: 
- Temp: 
- RR: 
- SpO2: 

Physical Exam:

## Assessment
Diagnosis/Impression:

## Plan
Treatment Plan:
1. 
2. 
3. 

Follow-up:`,
                isSystem: true,
                createdAt: new Date().toISOString()
            },
            {
                id: 'template-hipaa',
                name: 'HIPAA Consent Form',
                category: 'compliance',
                description: 'HIPAA privacy authorization form',
                content: `# HIPAA AUTHORIZATION FORM

I authorize the use or disclosure of my protected health information as described below:

1. Information to be disclosed:
2. Purpose of disclosure:
3. Expiration date:
4. Right to revoke:

Patient Signature: ___________________________
Date: _______________`,
                isSystem: true,
                createdAt: new Date().toISOString()
            },
            {
                id: 'template-care-plan',
                name: 'Care Plan',
                category: 'clinical',
                description: 'Comprehensive care planning template',
                content: `# CARE PLAN

## Patient Goals
1. 
2. 
3. 

## Interventions
- 
- 
- 

## Evaluation Criteria
- 
- 
- 

## Follow-up Schedule`,
                isSystem: true,
                createdAt: new Date().toISOString()
            }
        ];
        
        templates.forEach(template => {
            Database.insert('templates', template);
        });
    }
};

// Initialize seed data when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Add seed data button to admin dashboard for easy testing
    if (AppState.userRole === 'admin') {
        const seedButton = document.createElement('button');
        seedButton.className = 'btn btn-secondary btn-sm';
        seedButton.innerHTML = '<i class="fas fa-seedling"></i> Load Sample Data';
        seedButton.style.position = 'fixed';
        seedButton.style.bottom = '20px';
        seedButton.style.right = '20px';
        seedButton.style.zIndex = '1000';
        seedButton.addEventListener('click', () => {
            SeedData.generateInitialData();
            seedButton.remove();
        });
        
        document.body.appendChild(seedButton);
    }
});
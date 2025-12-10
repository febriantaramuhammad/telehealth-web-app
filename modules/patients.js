// modules/patients.js - Basic version

class PatientsModule extends DashboardModule {
    async load() {
        if (!this.container) return;
        
        this.container.innerHTML = `
            <div class="module-header">
                <h2>Manajemen Pasien</h2>
                <div class="module-actions">
                    <button class="btn btn-primary" id="new-patient-btn">
                        <i class="fas fa-user-plus"></i> Pasien Baru
                    </button>
                </div>
            </div>
            
            <div class="search-filter-bar">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" id="patient-search" placeholder="Cari pasien..." class="form-control">
                </div>
            </div>
            
            <div class="patients-container">
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">Daftar Pasien</h3>
                        <span id="patient-count">Memuat...</span>
                    </div>
                    <div class="table-container">
                        <table class="data-table" id="patients-table">
                            <thead>
                                <tr>
                                    <th>Nama</th>
                                    <th>Telepon</th>
                                    <th>Email</th>
                                    <th>Tanggal Lahir</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody id="patients-table-body">
                                <!-- Patients will be loaded here -->
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <!-- Patient Modal -->
                <div class="modal" id="patient-modal">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h3>Pasien Baru</h3>
                            <button class="modal-close">&times;</button>
                        </div>
                        <div class="modal-body">
                            <form id="patient-form">
                                <div class="form-group">
                                    <label for="patient-name">Nama Lengkap *</label>
                                    <input type="text" id="patient-name" name="name" required>
                                </div>
                                <div class="form-group">
                                    <label for="patient-phone">Telepon</label>
                                    <input type="tel" id="patient-phone" name="phone">
                                </div>
                                <div class="form-group">
                                    <label for="patient-email">Email</label>
                                    <input type="email" id="patient-email" name="email">
                                </div>
                                <div class="form-actions">
                                    <button type="button" class="btn btn-secondary" id="cancel-patient">Batal</button>
                                    <button type="submit" class="btn btn-primary">Simpan</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        await this.loadPatients();
        this.setupEventListeners();
    }
    
    async loadPatients() {
        try {
            const patients = Database.get('patients');
            const tbody = document.getElementById('patients-table-body');
            const count = document.getElementById('patient-count');
            
            if (!tbody || !count) return;
            
            if (patients.length === 0) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="5" class="empty-state">
                            <i class="fas fa-user-friends"></i>
                            <p>Belum ada pasien. Tambah pasien pertama Anda!</p>
                        </td>
                    </tr>
                `;
                count.textContent = '0 pasien';
                return;
            }
            
            tbody.innerHTML = patients.map(patient => `
                <tr>
                    <td><strong>${patient.name || 'N/A'}</strong></td>
                    <td>${patient.phone || '-'}</td>
                    <td>${patient.email || '-'}</td>
                    <td>${patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString('id-ID') : '-'}</td>
                    <td class="actions">
                        <button class="btn-action edit" data-id="${patient.id}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-action delete" data-id="${patient.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
            
            count.textContent = `${patients.length} pasien`;
            
        } catch (error) {
            console.error('Error loading patients:', error);
        }
    }
    
    setupEventListeners() {
        // New patient button
        const newPatientBtn = document.getElementById('new-patient-btn');
        if (newPatientBtn) {
            newPatientBtn.addEventListener('click', () => this.openPatientModal());
        }
        
        // Patient form submission
        const patientForm = document.getElementById('patient-form');
        if (patientForm) {
            patientForm.addEventListener('submit', (e) => this.savePatient(e));
        }
        
        // Cancel button
        const cancelBtn = document.getElementById('cancel-patient');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.closePatientModal());
        }
        
        // Modal close
        const modalClose = document.querySelector('#patient-modal .modal-close');
        if (modalClose) {
            modalClose.addEventListener('click', () => this.closePatientModal());
        }
        
        // Search
        const searchInput = document.getElementById('patient-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.searchPatients(e.target.value));
        }
        
        // Delegate table actions
        const tbody = document.getElementById('patients-table-body');
        if (tbody) {
            tbody.addEventListener('click', (e) => {
                const btn = e.target.closest('button');
                if (!btn) return;
                
                const id = btn.getAttribute('data-id');
                if (!id) return;
                
                if (btn.classList.contains('edit')) {
                    this.editPatient(id);
                } else if (btn.classList.contains('delete')) {
                    this.deletePatient(id);
                }
            });
        }
    }
    
    openPatientModal(patient = null) {
        const modal = document.getElementById('patient-modal');
        const form = document.getElementById('patient-form');
        
        if (patient) {
            // Edit mode
            modal.querySelector('h3').textContent = 'Edit Pasien';
            form.querySelector('#patient-name').value = patient.name || '';
            form.querySelector('#patient-phone').value = patient.phone || '';
            form.querySelector('#patient-email').value = patient.email || '';
            form.dataset.editId = patient.id;
        } else {
            // New mode
            modal.querySelector('h3').textContent = 'Pasien Baru';
            form.reset();
            delete form.dataset.editId;
        }
        
        modal.classList.add('active');
    }
    
    closePatientModal() {
        const modal = document.getElementById('patient-modal');
        modal.classList.remove('active');
    }
    
    async savePatient(e) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        if (!data.name) {
            Notification.show('Nama pasien harus diisi', 'error');
            return;
        }
        
        try {
            const patientData = {
                name: data.name,
                phone: data.phone,
                email: data.email,
                updatedAt: new Date().toISOString()
            };
            
            if (form.dataset.editId) {
                // Update existing
                Database.update('patients', form.dataset.editId, patientData);
                Notification.show('Pasien berhasil diperbarui', 'success');
            } else {
                // Create new
                patientData.createdAt = new Date().toISOString();
                Database.insert('patients', patientData);
                Notification.show('Pasien berhasil ditambahkan', 'success');
            }
            
            this.closePatientModal();
            await this.loadPatients();
            
        } catch (error) {
            console.error('Error saving patient:', error);
            Notification.show('Gagal menyimpan pasien', 'error');
        }
    }
    
    editPatient(id) {
        const patients = Database.get('patients');
        const patient = patients.find(p => p.id === id);
        if (patient) {
            this.openPatientModal(patient);
        }
    }
    
    deletePatient(id) {
        if (confirm('Apakah Anda yakin ingin menghapus pasien ini?')) {
            Database.delete('patients', id);
            Notification.show('Pasien berhasil dihapus', 'success');
            this.loadPatients();
        }
    }
    
    searchPatients(query) {
        const patients = Database.get('patients');
        const tbody = document.getElementById('patients-table-body');
        
        if (!tbody) return;
        
        if (!query.trim()) {
            this.loadPatients();
            return;
        }
        
        const filtered = patients.filter(patient => 
            patient.name?.toLowerCase().includes(query.toLowerCase()) ||
            patient.email?.toLowerCase().includes(query.toLowerCase()) ||
            patient.phone?.includes(query)
        );
        
        if (filtered.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-state">
                        <i class="fas fa-search"></i>
                        <p>Tidak ditemukan pasien dengan kata kunci "${query}"</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = filtered.map(patient => `
            <tr>
                <td><strong>${patient.name || 'N/A'}</strong></td>
                <td>${patient.phone || '-'}</td>
                <td>${patient.email || '-'}</td>
                <td>${patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString('id-ID') : '-'}</td>
                <td class="actions">
                    <button class="btn-action edit" data-id="${patient.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action delete" data-id="${patient.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
}
class SchedulingModule extends DashboardModule {
    async load() {
        if (!this.container) return;
        
        this.container.innerHTML = `
            <div class="module-header">
                <h2>Manajemen Penjadwalan</h2>
                <div class="module-actions">
                    <button class="btn btn-primary" id="new-appointment-btn">
                        <i class="fas fa-plus"></i> Janji Baru
                    </button>
                    <button class="btn btn-secondary" id="view-calendar-btn">
                        <i class="fas fa-calendar-alt"></i> Kalender
                    </button>
                </div>
            </div>
            
            <div class="tabs">
                <button class="tab active" data-tab="upcoming">Mendatang</button>
                <button class="tab" data-tab="today">Hari Ini</button>
                <button class="tab" data-tab="past">Riwayat</button>
                <button class="tab" data-tab="calendar">Kalender</button>
            </div>
            
            <div class="tab-content active" id="upcoming-tab">
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">Janji Mendatang</h3>
                        <div class="card-actions">
                            <select id="filter-status" class="form-control-sm">
                                <option value="">Semua Status</option>
                                <option value="scheduled">Terjadwal</option>
                                <option value="confirmed">Dikonfirmasi</option>
                                <option value="cancelled">Dibatalkan</option>
                            </select>
                        </div>
                    </div>
                    <div class="table-container">
                        <div class="table-responsive">
                            <table class="data-table" id="appointments-table">
                                <thead>
                                    <tr>
                                        <th>Tanggal & Waktu</th>
                                        <th>Pasien</th>
                                        <th>Jenis</th>
                                        <th>Alasan</th>
                                        <th>Status</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <!-- Appointments will be loaded here -->
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="table-footer">
                        <div class="table-info" id="appointments-info"></div>
                        <div class="table-pagination" id="appointments-pagination"></div>
                    </div>
                </div>
            </div>
            
            <div class="tab-content" id="today-tab">
                <div class="today-appointments" id="today-appointments">
                    <!-- Today's appointments will be loaded here -->
                </div>
            </div>
            
            <div class="tab-content" id="past-tab">
                <div class="past-appointments" id="past-appointments">
                    <!-- Past appointments will be loaded here -->
                </div>
            </div>
            
            <div class="tab-content" id="calendar-tab">
                <div class="calendar-container">
                    <div class="calendar-widget">
                        <div class="calendar-header">
                            <h3 id="current-month">Januari 2024</h3>
                            <div class="calendar-navigation">
                                <button id="prev-month"><i class="fas fa-chevron-left"></i></button>
                                <button id="today-btn">Hari Ini</button>
                                <button id="next-month"><i class="fas fa-chevron-right"></i></button>
                            </div>
                        </div>
                        <div id="calendar-grid"></div>
                    </div>
                    <div class="calendar-events" id="calendar-events">
                        <!-- Events for selected day will be shown here -->
                    </div>
                </div>
            </div>
            
            <!-- New Appointment Modal -->
            <div class="modal" id="appointment-modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 id="modal-title">Janji Baru</h3>
                        <button class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="appointment-form">
                            <input type="hidden" id="appointment-id" name="id">
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="patient-select">Pasien *</label>
                                    <select id="patient-select" name="patientId" required>
                                        <option value="">Pilih pasien...</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="appointment-type">Jenis Janji *</label>
                                    <select id="appointment-type" name="type" required>
                                        <option value="">Pilih jenis...</option>
                                        <option value="consultation">Konsultasi</option>
                                        <option value="followup">Tindak Lanjut</option>
                                        <option value="emergency">Darurat</option>
                                        <option value="routine">Rutin</option>
                                        <option value="vaccination">Vaksinasi</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="appointment-date">Tanggal *</label>
                                    <input type="date" id="appointment-date" name="date" required>
                                </div>
                                <div class="form-group">
                                    <label for="appointment-time">Waktu *</label>
                                    <input type="time" id="appointment-time" name="time" required>
                                </div>
                                <div class="form-group">
                                    <label for="appointment-duration">Durasi (menit)</label>
                                    <select id="appointment-duration" name="duration">
                                        <option value="15">15 menit</option>
                                        <option value="30" selected>30 menit</option>
                                        <option value="45">45 menit</option>
                                        <option value="60">60 menit</option>
                                        <option value="90">90 menit</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label for="appointment-reason">Alasan/Ringkasan *</label>
                                <textarea id="appointment-reason" name="reason" rows="3" required></textarea>
                            </div>
                            
                            <div class="form-group">
                                <label for="appointment-notes">Catatan Tambahan</label>
                                <textarea id="appointment-notes" name="notes" rows="2"></textarea>
                            </div>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="appointment-status">Status</label>
                                    <select id="appointment-status" name="status">
                                        <option value="scheduled">Terjadwal</option>
                                        <option value="confirmed">Dikonfirmasi</option>
                                        <option value="cancelled">Dibatalkan</option>
                                        <option value="completed">Selesai</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="appointment-mode">Mode</label>
                                    <select id="appointment-mode" name="mode">
                                        <option value="in-person">Tatap Muka</option>
                                        <option value="telehealth">Telehealth</option>
                                        <option value="phone">Telepon</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div class="form-actions">
                                <button type="button" class="btn btn-secondary" id="cancel-appointment">Batal</button>
                                <button type="submit" class="btn btn-primary" id="save-appointment">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;
        
        await this.loadData();
        this.setupEventListeners();
        this.setupCalendar();
    }
    
    async loadData() {
        await this.loadAppointments();
        await this.loadPatients();
    }
    
    async loadAppointments() {
        const appointments = Database.get('appointments');
        const patients = Database.get('patients');
        
        // Get current user's appointments
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        let userAppointments = appointments;
        
        if (currentUser.role === 'client') {
            userAppointments = appointments.filter(apt => 
                apt.providerId === currentUser.id
            );
        }
        
        // Sort by date
        userAppointments.sort((a, b) => {
            const dateA = new Date(`${a.date}T${a.time}`);
            const dateB = new Date(`${b.date}T${b.time}`);
            return dateA - dateB;
        });
        
        this.appointments = userAppointments;
        this.patients = patients;
        
        this.renderUpcomingAppointments();
        this.renderTodayAppointments();
        this.renderPastAppointments();
    }
    
    async loadPatients() {
        const patients = Database.get('patients');
        const select = document.getElementById('patient-select');
        if (!select) return;
        
        select.innerHTML = '<option value="">Pilih pasien...</option>' +
            patients.map(patient => `
                <option value="${patient.id}">${patient.name} - ${patient.phone || 'No Phone'}</option>
            `).join('');
    }
    
    renderUpcomingAppointments() {
        const now = new Date();
        const upcoming = this.appointments.filter(apt => {
            const aptDate = new Date(`${apt.date}T${apt.time}`);
            return aptDate >= now && apt.status !== 'cancelled' && apt.status !== 'completed';
        });
        
        const tbody = document.querySelector('#appointments-table tbody');
        if (!tbody) return;
        
        tbody.innerHTML = upcoming.map(apt => {
            const patient = this.patients.find(p => p.id === apt.patientId);
            return `
                <tr data-id="${apt.id}">
                    <td>
                        <strong>${DateTimeUtils.formatDate(apt.date)}</strong><br>
                        <small>${apt.time}</small>
                    </td>
                    <td>${patient?.name || 'Unknown'}</td>
                    <td>${this.getAppointmentTypeLabel(apt.type)}</td>
                    <td>${apt.reason || '-'}</td>
                    <td><span class="status-badge status-${apt.status}">${this.getStatusLabel(apt.status)}</span></td>
                    <td class="actions">
                        <button class="btn-action view" title="Lihat" data-id="${apt.id}">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-action edit" title="Edit" data-id="${apt.id}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-action delete" title="Hapus" data-id="${apt.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
        
        const info = document.getElementById('appointments-info');
        if (info) {
            info.textContent = `Menampilkan ${upcoming.length} dari ${this.appointments.length} janji`;
        }
    }
    
    renderTodayAppointments() {
        const today = new Date().toISOString().split('T')[0];
        const todayApps = this.appointments.filter(apt => 
            apt.date === today && 
            apt.status !== 'cancelled'
        ).sort((a, b) => a.time.localeCompare(b.time));
        
        const container = document.getElementById('today-appointments');
        if (!container) return;
        
        if (todayApps.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-day"></i>
                    <h3>Tidak ada janji hari ini</h3>
                    <p>Anda tidak memiliki janji yang dijadwalkan untuk hari ini.</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `
            <div class="today-list">
                ${todayApps.map(apt => {
                    const patient = this.patients.find(p => p.id === apt.patientId);
                    return `
                        <div class="appointment-card ${apt.status}" data-id="${apt.id}">
                            <div class="appointment-time">${apt.time}</div>
                            <div class="appointment-info">
                                <div class="appointment-patient">${patient?.name || 'Unknown'}</div>
                                <div class="appointment-reason">${apt.reason}</div>
                                <div class="appointment-type">${this.getAppointmentTypeLabel(apt.type)} • ${apt.mode === 'telehealth' ? 'Online' : 'Tatap Muka'}</div>
                            </div>
                            <div class="appointment-actions">
                                <span class="status-badge status-${apt.status}">${this.getStatusLabel(apt.status)}</span>
                                <button class="btn-action start" title="Mulai" data-id="${apt.id}">
                                    <i class="fas fa-play"></i>
                                </button>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }
    
    renderPastAppointments() {
        const now = new Date();
        const past = this.appointments.filter(apt => {
            const aptDate = new Date(`${apt.date}T${apt.time}`);
            return aptDate < now || apt.status === 'completed' || apt.status === 'cancelled';
        }).slice(0, 50); // Limit to 50 most recent
        
        const container = document.getElementById('past-appointments');
        if (!container) return;
        
        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">Riwayat Janji (${past.length})</h3>
                    <div class="card-actions">
                        <input type="date" id="history-filter-date" class="form-control-sm">
                    </div>
                </div>
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Tanggal</th>
                                <th>Pasien</th>
                                <th>Jenis</th>
                                <th>Status</th>
                                <th>Catatan</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${past.map(apt => {
                                const patient = this.patients.find(p => p.id === apt.patientId);
                                return `
                                    <tr>
                                        <td>${DateTimeUtils.formatDate(apt.date)} ${apt.time}</td>
                                        <td>${patient?.name || 'Unknown'}</td>
                                        <td>${this.getAppointmentTypeLabel(apt.type)}</td>
                                        <td><span class="status-badge status-${apt.status}">${this.getStatusLabel(apt.status)}</span></td>
                                        <td>${apt.notes || '-'}</td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }
    
    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const tabId = tab.getAttribute('data-tab');
                this.switchTab(tabId);
            });
        });
        
        // New appointment button
        document.getElementById('new-appointment-btn')?.addEventListener('click', () => {
            this.openAppointmentModal();
        });
        
        // View calendar button
        document.getElementById('view-calendar-btn')?.addEventListener('click', () => {
            this.switchTab('calendar');
        });
        
        // Filter status change
        document.getElementById('filter-status')?.addEventListener('change', (e) => {
            this.filterAppointments(e.target.value);
        });
        
        // Appointment form submission
        document.getElementById('appointment-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveAppointment();
        });
        
        // Cancel button
        document.getElementById('cancel-appointment')?.addEventListener('click', () => {
            this.closeAppointmentModal();
        });
        
        // Modal close
        document.querySelector('#appointment-modal .modal-close')?.addEventListener('click', () => {
            this.closeAppointmentModal();
        });
        
        // Click outside modal to close
        document.getElementById('appointment-modal')?.addEventListener('click', (e) => {
            if (e.target.id === 'appointment-modal') {
                this.closeAppointmentModal();
            }
        });
        
        // Delegate table actions
        document.querySelector('#appointments-table tbody')?.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;
            
            const id = btn.getAttribute('data-id');
            if (!id) return;
            
            if (btn.classList.contains('view')) {
                this.viewAppointment(id);
            } else if (btn.classList.contains('edit')) {
                this.editAppointment(id);
            } else if (btn.classList.contains('delete')) {
                this.deleteAppointment(id);
            }
        });
        
        // Today appointments actions
        document.getElementById('today-appointments')?.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;
            
            const id = btn.getAttribute('data-id');
            if (id && btn.classList.contains('start')) {
                this.startAppointment(id);
            }
        });
    }
    
    switchTab(tabId) {
        // Update tabs
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.toggle('active', tab.getAttribute('data-tab') === tabId);
        });
        
        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === `${tabId}-tab`);
        });
        
        // Refresh data if needed
        if (tabId === 'today') {
            this.renderTodayAppointments();
        } else if (tabId === 'calendar') {
            this.renderCalendar();
        }
    }
    
    openAppointmentModal(appointment = null) {
        const modal = document.getElementById('appointment-modal');
        const form = document.getElementById('appointment-form');
        const title = document.getElementById('modal-title');
        
        if (appointment) {
            // Edit mode
            title.textContent = 'Edit Janji';
            form.querySelector('#appointment-id').value = appointment.id;
            form.querySelector('#patient-select').value = appointment.patientId;
            form.querySelector('#appointment-type').value = appointment.type;
            form.querySelector('#appointment-date').value = appointment.date;
            form.querySelector('#appointment-time').value = appointment.time;
            form.querySelector('#appointment-duration').value = appointment.duration || '30';
            form.querySelector('#appointment-reason').value = appointment.reason || '';
            form.querySelector('#appointment-notes').value = appointment.notes || '';
            form.querySelector('#appointment-status').value = appointment.status || 'scheduled';
            form.querySelector('#appointment-mode').value = appointment.mode || 'in-person';
        } else {
            // New mode
            title.textContent = 'Janji Baru';
            form.reset();
            form.querySelector('#appointment-id').value = '';
            
            // Set default date to tomorrow
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            form.querySelector('#appointment-date').value = tomorrow.toISOString().split('T')[0];
            
            // Set default time to 9:00 AM
            form.querySelector('#appointment-time').value = '09:00';
        }
        
        modal.classList.add('active');
    }
    
    closeAppointmentModal() {
        document.getElementById('appointment-modal').classList.remove('active');
    }
    
    async saveAppointment() {
        const form = document.getElementById('appointment-form');
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Validate
        if (!data.patientId || !data.date || !data.time || !data.reason) {
            Notification.show('Harap isi semua field yang wajib', 'error');
            return;
        }
        
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        const appointmentData = {
            patientId: data.patientId,
            providerId: currentUser.id,
            type: data.type,
            date: data.date,
            time: data.time,
            duration: parseInt(data.duration) || 30,
            reason: data.reason,
            notes: data.notes,
            status: data.status || 'scheduled',
            mode: data.mode || 'in-person',
            updatedAt: new Date().toISOString()
        };
        
        if (data.id) {
            // Update existing
            appointmentData.id = data.id;
            Database.update('appointments', data.id, appointmentData);
            Notification.show('Janji berhasil diperbarui', 'success');
        } else {
            // Create new
            appointmentData.createdAt = new Date().toISOString();
            Database.insert('appointments', appointmentData);
            Notification.show('Janji berhasil dibuat', 'success');
            
            // Create notification for reminder
            const notification = {
                id: Database.generateId(),
                userId: currentUser.id,
                type: 'appointment',
                title: 'Janji Baru Dibuat',
                message: `Janji dengan pasien pada ${data.date} ${data.time}`,
                read: false,
                createdAt: new Date().toISOString()
            };
            Database.insert('notifications', notification);
        }
        
        this.closeAppointmentModal();
        await this.loadData();
    }
    
    viewAppointment(id) {
        const appointment = this.appointments.find(apt => apt.id === id);
        if (!appointment) return;
        
        const patient = this.patients.find(p => p.id === appointment.patientId);
        
        // Show appointment details in a modal or alert
        alert(`
            Detail Janji:
            Pasien: ${patient?.name || 'Unknown'}
            Tanggal: ${appointment.date}
            Waktu: ${appointment.time}
            Jenis: ${this.getAppointmentTypeLabel(appointment.type)}
            Status: ${this.getStatusLabel(appointment.status)}
            Alasan: ${appointment.reason}
            Catatan: ${appointment.notes || '-'}
        `);
    }
    
    editAppointment(id) {
        const appointment = this.appointments.find(apt => apt.id === id);
        if (appointment) {
            this.openAppointmentModal(appointment);
        }
    }
    
    deleteAppointment(id) {
        if (confirm('Apakah Anda yakin ingin menghapus janji ini?')) {
            Database.delete('appointments', id);
            Notification.show('Janji berhasil dihapus', 'success');
            this.loadData();
        }
    }
    
    startAppointment(id) {
        const appointment = this.appointments.find(apt => apt.id === id);
        if (!appointment) return;
        
        if (appointment.mode === 'telehealth') {
            // Redirect to telehealth module
            dashboardManager.loadModule('telehealth');
            Notification.show('Mengarahkan ke konsultasi telehealth...', 'info');
        } else {
            // Mark as in progress
            Database.update('appointments', id, { status: 'in-progress' });
            Notification.show('Memulai konsultasi tatap muka...', 'info');
        }
    }
    
    filterAppointments(status) {
        const rows = document.querySelectorAll('#appointments-table tbody tr');
        rows.forEach(row => {
            if (!status || row.querySelector('.status-badge').classList.contains(`status-${status}`)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    }
    
    setupCalendar() {
        this.currentDate = new Date();
        this.renderCalendar();
        
        document.getElementById('prev-month')?.addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
            this.renderCalendar();
        });
        
        document.getElementById('next-month')?.addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
            this.renderCalendar();
        });
        
        document.getElementById('today-btn')?.addEventListener('click', () => {
            this.currentDate = new Date();
            this.renderCalendar();
        });
    }
    
    renderCalendar() {
        const monthYear = this.currentDate.toLocaleDateString('id-ID', {
            month: 'long',
            year: 'numeric'
        });
        
        document.getElementById('current-month').textContent = monthYear;
        
        const firstDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
        const lastDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDay = firstDay.getDay();
        
        const calendarGrid = document.getElementById('calendar-grid');
        if (!calendarGrid) return;
        
        // Day headers
        const dayNames = ['Ming', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
        let calendarHTML = dayNames.map(day => `
            <div class="calendar-day-header">${day}</div>
        `).join('');
        
        // Empty cells for days before the first day of month
        for (let i = 0; i < startingDay; i++) {
            calendarHTML += '<div class="calendar-day empty"></div>';
        }
        
        // Days of the month
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];
        
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${this.currentDate.getFullYear()}-${String(this.currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const hasAppointment = this.appointments.some(apt => apt.date === dateStr);
            const isToday = dateStr === todayStr;
            
            calendarHTML += `
                <div class="calendar-day ${isToday ? 'today' : ''} ${hasAppointment ? 'has-appointment' : ''}" 
                     data-date="${dateStr}">
                    ${day}
                </div>
            `;
        }
        
        calendarGrid.innerHTML = calendarHTML;
        
        // Add click listeners to days
        calendarGrid.querySelectorAll('.calendar-day[data-date]').forEach(day => {
            day.addEventListener('click', () => {
                const date = day.getAttribute('data-date');
                this.showDayEvents(date);
            });
        });
    }
    
    showDayEvents(date) {
        const dayAppointments = this.appointments.filter(apt => apt.date === date);
        const container = document.getElementById('calendar-events');
        
        if (!container) return;
        
        if (dayAppointments.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-day"></i>
                    <h3>Tidak ada janji</h3>
                    <p>Tidak ada janji yang dijadwalkan untuk tanggal ini.</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">Janji pada ${DateTimeUtils.formatDate(date)}</h3>
                </div>
                <div class="day-events">
                    ${dayAppointments.map(apt => {
                        const patient = this.patients.find(p => p.id === apt.patientId);
                        return `
                            <div class="event-item">
                                <div class="event-time">${apt.time}</div>
                                <div class="event-details">
                                    <div class="event-patient">${patient?.name || 'Unknown'}</div>
                                    <div class="event-reason">${apt.reason}</div>
                                    <div class="event-status">
                                        <span class="status-badge status-${apt.status}">${this.getStatusLabel(apt.status)}</span>
                                    </div>
                                </div>
                                <div class="event-actions">
                                    <button class="btn-action view" data-id="${apt.id}">
                                        <i class="fas fa-eye"></i>
                                    </button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
        
        // Add event listeners to view buttons
        container.querySelectorAll('.btn-action.view').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                this.viewAppointment(id);
            });
        });
    }
    
    getAppointmentTypeLabel(type) {
        const types = {
            'consultation': 'Konsultasi',
            'followup': 'Tindak Lanjut',
            'emergency': 'Darurat',
            'routine': 'Rutin',
            'vaccination': 'Vaksinasi'
        };
        return types[type] || type;
    }
    
    getStatusLabel(status) {
        const statuses = {
            'scheduled': 'Terjadwal',
            'confirmed': 'Dikonfirmasi',
            'cancelled': 'Dibatalkan',
            'completed': 'Selesai',
            'in-progress': 'Berlangsung',
            'pending': 'Menunggu'
        };
        return statuses[status] || status;
    }
}
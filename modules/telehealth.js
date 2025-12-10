class TelehealthModule extends DashboardModule {
    constructor() {
        super();
        this.currentSession = null;
        this.localStream = null;
        this.remoteStream = null;
        this.peerConnection = null;
        this.socket = null; // For real-time signaling (simulated)
    }
    
    async load() {
        if (!this.container) return;
        
        this.container.innerHTML = `
            <div class="module-header">
                <h2>Telehealth Consultation</h2>
                <div class="module-actions">
                    <button class="btn btn-primary" id="start-session-btn">
                        <i class="fas fa-video"></i> Mulai Sesi Baru
                    </button>
                    <button class="btn btn-secondary" id="join-session-btn">
                        <i class="fas fa-sign-in-alt"></i> Gabung Sesi
                    </button>
                </div>
            </div>
            
            <div class="telehealth-container">
                <div class="sessions-list" id="sessions-list">
                    <!-- Sessions will be loaded here -->
                </div>
                
                <div class="telehealth-main" id="telehealth-main" style="display: none;">
                    <div class="video-container">
                        <div class="video-header">
                            <h3 id="session-title">Telehealth Session</h3>
                            <div class="session-controls">
                                <button class="btn-control" id="toggle-video" title="Toggle Video">
                                    <i class="fas fa-video"></i>
                                </button>
                                <button class="btn-control" id="toggle-audio" title="Toggle Audio">
                                    <i class="fas fa-microphone"></i>
                                </button>
                                <button class="btn-control" id="toggle-chat" title="Toggle Chat">
                                    <i class="fas fa-comments"></i>
                                </button>
                                <button class="btn-control" id="screen-share" title="Share Screen">
                                    <i class="fas fa-desktop"></i>
                                </button>
                                <button class="btn-control danger" id="end-call" title="End Call">
                                    <i class="fas fa-phone-slash"></i>
                                </button>
                            </div>
                        </div>
                        
                        <div class="video-grid">
                            <div class="video-box local-video">
                                <video id="local-video" autoplay muted playsinline></video>
                                <div class="video-label">Anda</div>
                                <div class="video-status">
                                    <span class="status-indicator video-on">
                                        <i class="fas fa-video"></i>
                                    </span>
                                    <span class="status-indicator audio-on">
                                        <i class="fas fa-microphone"></i>
                                    </span>
                                </div>
                            </div>
                            
                            <div class="video-box remote-video">
                                <video id="remote-video" autoplay playsinline></video>
                                <div class="video-label" id="remote-user-label">Menunggu...</div>
                                <div class="connection-status">
                                    <span class="status-badge connecting" id="connection-status">Menghubungkan...</span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="session-info">
                            <div class="info-item">
                                <i class="fas fa-clock"></i>
                                <span id="call-timer">00:00</span>
                            </div>
                            <div class="info-item">
                                <i class="fas fa-user"></i>
                                <span id="participant-count">1 peserta</span>
                            </div>
                            <div class="info-item">
                                <i class="fas fa-signal"></i>
                                <span id="connection-quality">Baik</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="sidebar-panel">
                        <div class="panel-tabs">
                            <button class="panel-tab active" data-panel="chat">Chat</button>
                            <button class="panel-tab" data-panel="participants">Peserta</button>
                            <button class="panel-tab" data-panel="documents">Dokumen</button>
                            <button class="panel-tab" data-panel="notes">Catatan</button>
                        </div>
                        
                        <div class="panel-content active" id="chat-panel">
                            <div class="chat-messages" id="chat-messages">
                                <!-- Chat messages will appear here -->
                            </div>
                            <div class="chat-input">
                                <input type="text" id="chat-input" placeholder="Ketik pesan...">
                                <button id="send-message">
                                    <i class="fas fa-paper-plane"></i>
                                </button>
                            </div>
                        </div>
                        
                        <div class="panel-content" id="participants-panel">
                            <div class="participants-list" id="participants-list">
                                <!-- Participants will appear here -->
                            </div>
                        </div>
                        
                        <div class="panel-content" id="documents-panel">
                            <div class="documents-list">
                                <button class="btn btn-secondary btn-block" id="upload-document">
                                    <i class="fas fa-upload"></i> Unggah Dokumen
                                </button>
                                <div id="shared-documents">
                                    <!-- Shared documents will appear here -->
                                </div>
                            </div>
                        </div>
                        
                        <div class="panel-content" id="notes-panel">
                            <textarea id="session-notes" placeholder="Catatan konsultasi..." rows="10"></textarea>
                            <button class="btn btn-primary btn-block" id="save-notes">
                                <i class="fas fa-save"></i> Simpan Catatan
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Start Session Modal -->
            <div class="modal" id="start-session-modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Mulai Sesi Telehealth</h3>
                        <button class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="start-session-form">
                            <div class="form-group">
                                <label for="session-patient">Pasien</label>
                                <select id="session-patient" name="patientId" required>
                                    <option value="">Pilih pasien...</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label for="session-reason">Alasan Konsultasi</label>
                                <textarea id="session-reason" name="reason" rows="3" required></textarea>
                            </div>
                            
                            <div class="form-group">
                                <label for="session-type">Tipe Sesi</label>
                                <select id="session-type" name="type">
                                    <option value="consultation">Konsultasi</option>
                                    <option value="followup">Tindak Lanjut</option>
                                    <option value="emergency">Darurat</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label for="session-duration">Perkiraan Durasi (menit)</label>
                                <select id="session-duration" name="duration">
                                    <option value="15">15</option>
                                    <option value="30" selected>30</option>
                                    <option value="45">45</option>
                                    <option value="60">60</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label class="checkbox">
                                    <input type="checkbox" name="recordSession" checked>
                                    <span>Rekam sesi (jika diizinkan)</span>
                                </label>
                            </div>
                            
                            <div class="form-actions">
                                <button type="button" class="btn btn-secondary" id="cancel-start-session">Batal</button>
                                <button type="submit" class="btn btn-primary">Mulai Sesi</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
            
            <!-- Join Session Modal -->
            <div class="modal" id="join-session-modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Gabung Sesi Telehealth</h3>
                        <button class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="available-sessions" id="available-sessions">
                            <!-- Available sessions will be loaded here -->
                        </div>
                        <div class="join-by-code">
                            <h4>Atau gabung dengan kode</h4>
                            <div class="input-group">
                                <input type="text" id="session-code" placeholder="Masukkan kode sesi">
                                <button class="btn btn-primary" id="join-by-code">Gabung</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Waiting Room -->
            <div class="modal" id="waiting-room-modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Ruang Tunggu</h3>
                    </div>
                    <div class="modal-body">
                        <div class="waiting-room">
                            <div class="waiting-icon">
                                <i class="fas fa-video"></i>
                            </div>
                            <h4 id="waiting-title">Menunggu peserta...</h4>
                            <p id="waiting-message">Sesi akan dimulai ketika peserta lain bergabung.</p>
                            
                            <div class="waiting-participants" id="waiting-participants">
                                <!-- Waiting participants will appear here -->
                            </div>
                            
                            <div class="waiting-actions">
                                <button class="btn btn-secondary" id="cancel-waiting">Batalkan</button>
                                <button class="btn btn-primary" id="start-now">Mulai Sekarang</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        await this.loadSessions();
        this.setupEventListeners();
        this.loadPatientsForSession();
    }
    
    async loadSessions() {
        const sessions = Database.get('telehealthSessions');
        const patients = Database.get('patients');
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        
        // Filter sessions for current user
        const userSessions = sessions.filter(session => 
            session.providerId === currentUser.id || 
            session.patientId === currentUser.id
        ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        const container = document.getElementById('sessions-list');
        if (!container) return;
        
        if (userSessions.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-video"></i>
                    <h3>Tidak ada sesi telehealth</h3>
                    <p>Mulai sesi baru atau tunggu undangan untuk bergabung.</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">Sesi Terbaru</h3>
                </div>
                <div class="sessions-table">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Tanggal</th>
                                <th>Pasien</th>
                                <th>Alasan</th>
                                <th>Status</th>
                                <th>Durasi</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${userSessions.map(session => {
                                const patient = patients.find(p => p.id === session.patientId);
                                return `
                                    <tr>
                                        <td>${DateTimeUtils.formatDate(session.createdAt)}</td>
                                        <td>${patient?.name || 'Unknown'}</td>
                                        <td>${session.reason || '-'}</td>
                                        <td><span class="status-badge status-${session.status}">${this.getSessionStatusLabel(session.status)}</span></td>
                                        <td>${session.duration || '30'} menit</td>
                                        <td class="actions">
                                            ${session.status === 'scheduled' ? `
                                                <button class="btn-action join" data-id="${session.id}" title="Gabung">
                                                    <i class="fas fa-sign-in-alt"></i>
                                                </button>
                                            ` : ''}
                                            <button class="btn-action view" data-id="${session.id}" title="Lihat Detail">
                                                <i class="fas fa-eye"></i>
                                            </button>
                                        </td>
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
        // Start session button
        document.getElementById('start-session-btn')?.addEventListener('click', () => {
            this.openStartSessionModal();
        });
        
        // Join session button
        document.getElementById('join-session-btn')?.addEventListener('click', () => {
            this.openJoinSessionModal();
        });
        
        // Session form submission
        document.getElementById('start-session-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.createSession();
        });
        
        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.modal').forEach(modal => {
                    modal.classList.remove('active');
                });
            });
        });
        
        // Cancel buttons
        document.getElementById('cancel-start-session')?.addEventListener('click', () => {
            document.getElementById('start-session-modal').classList.remove('active');
        });
        
        // Join by code
        document.getElementById('join-by-code')?.addEventListener('click', () => {
            this.joinByCode();
        });
        
        // Video call controls
        document.getElementById('toggle-video')?.addEventListener('click', () => {
            this.toggleVideo();
        });
        
        document.getElementById('toggle-audio')?.addEventListener('click', () => {
            this.toggleAudio();
        });
        
        document.getElementById('end-call')?.addEventListener('click', () => {
            this.endCall();
        });
        
        // Chat
        document.getElementById('send-message')?.addEventListener('click', () => {
            this.sendMessage();
        });
        
        document.getElementById('chat-input')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
        
        // Panel tabs
        document.querySelectorAll('.panel-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const panel = tab.getAttribute('data-panel');
                this.switchPanel(panel);
            });
        });
        
        // Save notes
        document.getElementById('save-notes')?.addEventListener('click', () => {
            this.saveSessionNotes();
        });
        
        // Delegate session actions
        document.querySelector('.sessions-table')?.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;
            
            const id = btn.getAttribute('data-id');
            if (!id) return;
            
            if (btn.classList.contains('join')) {
                this.joinSession(id);
            } else if (btn.classList.contains('view')) {
                this.viewSessionDetails(id);
            }
        });
        
        // Waiting room actions
        document.getElementById('cancel-waiting')?.addEventListener('click', () => {
            this.cancelWaiting();
        });
        
        document.getElementById('start-now')?.addEventListener('click', () => {
            this.startSessionNow();
        });
    }
    
    loadPatientsForSession() {
        const patients = Database.get('patients');
        const select = document.getElementById('session-patient');
        if (!select) return;
        
        select.innerHTML = '<option value="">Pilih pasien...</option>' +
            patients.map(patient => `
                <option value="${patient.id}">${patient.name} - ${patient.phone || ''}</option>
            `).join('');
    }
    
    openStartSessionModal() {
        document.getElementById('start-session-modal').classList.add('active');
    }
    
    openJoinSessionModal() {
        this.loadAvailableSessions();
        document.getElementById('join-session-modal').classList.add('active');
    }
    
    loadAvailableSessions() {
        const sessions = Database.get('telehealthSessions');
        const patients = Database.get('patients');
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        
        // Get scheduled sessions that user can join
        const availableSessions = sessions.filter(session => 
            (session.status === 'scheduled' || session.status === 'waiting') &&
            (session.providerId === currentUser.id || session.patientId === currentUser.id)
        );
        
        const container = document.getElementById('available-sessions');
        if (!container) return;
        
        if (availableSessions.length === 0) {
            container.innerHTML = `
                <div class="empty-state-sm">
                    <i class="fas fa-video-slash"></i>
                    <p>Tidak ada sesi yang tersedia untuk bergabung</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `
            <h4>Sesi yang Tersedia</h4>
            <div class="sessions-grid">
                ${availableSessions.map(session => {
                    const patient = patients.find(p => p.id === session.patientId);
                    return `
                        <div class="session-card" data-id="${session.id}">
                            <div class="session-info">
                                <div class="session-patient">${patient?.name || 'Unknown'}</div>
                                <div class="session-reason">${session.reason || 'Telehealth Consultation'}</div>
                                <div class="session-meta">
                                    <span><i class="fas fa-clock"></i> ${session.duration || 30} menit</span>
                                    <span><i class="fas fa-calendar"></i> ${DateTimeUtils.formatDate(session.scheduledAt || session.createdAt)}</span>
                                </div>
                            </div>
                            <button class="btn btn-primary btn-sm join-session" data-id="${session.id}">
                                Gabung
                            </button>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
        
        // Add join listeners
        container.querySelectorAll('.join-session').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                this.joinSession(id);
            });
        });
    }
    
    async createSession() {
        const form = document.getElementById('start-session-form');
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        if (!data.patientId || !data.reason) {
            Notification.show('Harap pilih pasien dan isi alasan konsultasi', 'error');
            return;
        }
        
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        
        const session = {
            patientId: data.patientId,
            providerId: currentUser.id,
            reason: data.reason,
            type: data.type || 'consultation',
            duration: parseInt(data.duration) || 30,
            recordSession: data.recordSession === 'on',
            status: 'scheduled',
            scheduledAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            sessionCode: this.generateSessionCode()
        };
        
        const createdSession = Database.insert('telehealthSessions', session);
        
        // Create notification for patient
        const patient = Database.find('patients', p => p.id === data.patientId);
        if (patient) {
            const notification = {
                id: Database.generateId(),
                userId: currentUser.id, // In real app, this would be patient's user ID
                type: 'appointment',
                title: 'Undangan Telehealth',
                message: `Anda diundang untuk sesi telehealth dengan ${currentUser.name}`,
                read: false,
                createdAt: new Date().toISOString(),
                metadata: { sessionId: createdSession.id }
            };
            Database.insert('notifications', notification);
        }
        
        Notification.show('Sesi telehealth berhasil dibuat', 'success');
        document.getElementById('start-session-modal').classList.remove('active');
        
        // Show waiting room
        this.showWaitingRoom(createdSession);
    }
    
    joinSession(sessionId) {
        const session = Database.find('telehealthSessions', s => s.id === sessionId);
        if (!session) {
            Notification.show('Sesi tidak ditemukan', 'error');
            return;
        }
        
        this.currentSession = session;
        document.getElementById('join-session-modal').classList.remove('active');
        
        if (session.status === 'scheduled' || session.status === 'waiting') {
            this.showWaitingRoom(session);
        } else if (session.status === 'active') {
            this.joinActiveSession(session);
        } else {
            Notification.show('Sesi tidak aktif', 'warning');
        }
    }
    
    joinByCode() {
        const code = document.getElementById('session-code').value.trim();
        if (!code) {
            Notification.show('Masukkan kode sesi', 'warning');
            return;
        }
        
        const session = Database.find('telehealthSessions', s => s.sessionCode === code);
        if (session) {
            this.joinSession(session.id);
        } else {
            Notification.show('Kode sesi tidak valid', 'error');
        }
    }
    
    showWaitingRoom(session) {
        const patient = Database.find('patients', p => p.id === session.patientId);
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        
        const modal = document.getElementById('waiting-room-modal');
        const title = document.getElementById('waiting-title');
        const message = document.getElementById('waiting-message');
        
        title.textContent = `Menunggu ${currentUser.id === session.providerId ? patient?.name || 'Pasien' : 'Dokter'}...`;
        message.textContent = `Sesi: ${session.reason}`;
        
        // Update participants list
        const participantsContainer = document.getElementById('waiting-participants');
        participantsContainer.innerHTML = `
            <div class="participant">
                <div class="participant-avatar">${currentUser.name.charAt(0)}</div>
                <div class="participant-info">
                    <div class="participant-name">${currentUser.name} (Anda)</div>
                    <div class="participant-role">${currentUser.role === 'admin' ? 'Dokter' : 'Tenaga Medis'}</div>
                </div>
                <span class="status-badge success">Online</span>
            </div>
        `;
        
        modal.classList.add('active');
        
        // Simulate waiting for other participant
        this.waitingTimer = setTimeout(() => {
            if (modal.classList.contains('active')) {
                this.startVideoCall(session);
            }
        }, 3000); // Wait 3 seconds for demo
    }
    
    cancelWaiting() {
        clearTimeout(this.waitingTimer);
        document.getElementById('waiting-room-modal').classList.remove('active');
        
        if (this.currentSession) {
            Database.update('telehealthSessions', this.currentSession.id, { 
                status: 'cancelled',
                endedAt: new Date().toISOString()
            });
            this.currentSession = null;
        }
    }
    
    startSessionNow() {
        clearTimeout(this.waitingTimer);
        document.getElementById('waiting-room-modal').classList.remove('active');
        
        if (this.currentSession) {
            this.startVideoCall(this.currentSession);
        }
    }
    
    async startVideoCall(session) {
        // Update session status
        Database.update('telehealthSessions', session.id, {
            status: 'active',
            startedAt: new Date().toISOString()
        });
        
        this.currentSession = { ...session, status: 'active' };
        
        // Show video call interface
        document.getElementById('sessions-list').style.display = 'none';
        document.getElementById('telehealth-main').style.display = 'flex';
        
        // Set session title
        const patient = Database.find('patients', p => p.id === session.patientId);
        document.getElementById('session-title').textContent = 
            `Telehealth: ${patient?.name || 'Pasien'} - ${session.reason}`;
        
        try {
            // Initialize video call
            await this.initializeMedia();
            await this.initializeWebRTC();
            
            // Start call timer
            this.startCallTimer();
            
        } catch (error) {
            console.error('Error starting video call:', error);
            Notification.show('Gagal memulai video call: ' + error.message, 'error');
        }
    }
    
    async initializeMedia() {
        try {
            // Get user media
            this.localStream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            });
            
            const localVideo = document.getElementById('local-video');
            if (localVideo) {
                localVideo.srcObject = this.localStream;
            }
            
            // Initialize remote stream
            this.remoteStream = new MediaStream();
            const remoteVideo = document.getElementById('remote-video');
            if (remoteVideo) {
                remoteVideo.srcObject = this.remoteStream;
            }
            
        } catch (error) {
            console.error('Error accessing media devices:', error);
            throw error;
        }
    }
    
    async initializeWebRTC() {
        // This is a simplified WebRTC implementation for demo
        // In a real app, you would use a signaling server and proper peer connection
        
        try {
            // Create peer connection configuration
            const configuration = {
                iceServers: [
                    { urls: 'stun:stun.l.google.com:19302' }
                ]
            };
            
            this.peerConnection = new RTCPeerConnection(configuration);
            
            // Add local stream to peer connection
            if (this.localStream) {
                this.localStream.getTracks().forEach(track => {
                    this.peerConnection.addTrack(track, this.localStream);
                });
            }
            
            // Handle remote stream
            this.peerConnection.ontrack = (event) => {
                event.streams[0].getTracks().forEach(track => {
                    this.remoteStream.addTrack(track);
                });
            };
            
            // Handle ICE candidates
            this.peerConnection.onicecandidate = (event) => {
                if (event.candidate) {
                    // Send candidate to remote peer (simulated)
                    console.log('New ICE candidate:', event.candidate);
                }
            };
            
            // Handle connection state
            this.peerConnection.onconnectionstatechange = () => {
                const state = this.peerConnection.connectionState;
                const statusElement = document.getElementById('connection-status');
                
                if (statusElement) {
                    statusElement.textContent = state;
                    statusElement.className = `status-badge ${state}`;
                }
                
                if (state === 'connected') {
                    Notification.show('Koneksi berhasil', 'success');
                } else if (state === 'failed' || state === 'disconnected') {
                    Notification.show('Koneksi terputus', 'error');
                }
            };
            
            // Create and set local description (simplified for demo)
            const offer = await this.peerConnection.createOffer();
            await this.peerConnection.setLocalDescription(offer);
            
            // Simulate receiving answer from remote peer
            setTimeout(() => {
                this.simulateRemotePeer();
            }, 1000);
            
        } catch (error) {
            console.error('Error initializing WebRTC:', error);
            throw error;
        }
    }
    
    simulateRemotePeer() {
        // This simulates a remote peer for demo purposes
        // In a real app, this would be handled by a signaling server
        
        if (!this.peerConnection) return;
        
        const remoteConnection = new RTCPeerConnection({
            iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
        });
        
        // Simulate remote stream (using black video for demo)
        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 480;
        const context = canvas.getContext('2d');
        
        // Draw a simple pattern to simulate video
        const drawFrame = () => {
            context.fillStyle = '#1e293b';
            context.fillRect(0, 0, canvas.width, canvas.height);
            
            // Draw some text
            context.fillStyle = '#ffffff';
            context.font = '48px Arial';
            context.textAlign = 'center';
            context.fillText('Demo Video', canvas.width / 2, canvas.height / 2);
            
            context.font = '24px Arial';
            context.fillText('Remote Participant', canvas.width / 2, canvas.height / 2 + 50);
            
            // Update canvas stream
            const stream = canvas.captureStream(30);
            stream.getTracks().forEach(track => {
                remoteConnection.addTrack(track, stream);
            });
            
            requestAnimationFrame(drawFrame);
        };
        
        drawFrame();
        
        // Set remote description
        remoteConnection.setRemoteDescription(this.peerConnection.localDescription)
            .then(() => remoteConnection.createAnswer())
            .then(answer => {
                remoteConnection.setLocalDescription(answer);
                this.peerConnection.setRemoteDescription(answer);
            });
        
        // Handle ICE candidates
        remoteConnection.onicecandidate = (event) => {
            if (event.candidate && this.peerConnection) {
                this.peerConnection.addIceCandidate(event.candidate);
            }
        };
        
        this.peerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                remoteConnection.addIceCandidate(event.candidate);
            }
        };
    }
    
    toggleVideo() {
        if (!this.localStream) return;
        
        const videoTrack = this.localStream.getVideoTracks()[0];
        if (videoTrack) {
            videoTrack.enabled = !videoTrack.enabled;
            
            const btn = document.getElementById('toggle-video');
            const indicator = document.querySelector('.video-status .video-on');
            
            if (videoTrack.enabled) {
                btn.innerHTML = '<i class="fas fa-video"></i>';
                indicator.style.color = 'var(--success-color)';
            } else {
                btn.innerHTML = '<i class="fas fa-video-slash"></i>';
                indicator.style.color = 'var(--danger-color)';
            }
        }
    }
    
    toggleAudio() {
        if (!this.localStream) return;
        
        const audioTrack = this.localStream.getAudioTracks()[0];
        if (audioTrack) {
            audioTrack.enabled = !audioTrack.enabled;
            
            const btn = document.getElementById('toggle-audio');
            const indicator = document.querySelector('.video-status .audio-on');
            
            if (audioTrack.enabled) {
                btn.innerHTML = '<i class="fas fa-microphone"></i>';
                indicator.style.color = 'var(--success-color)';
            } else {
                btn.innerHTML = '<i class="fas fa-microphone-slash"></i>';
                indicator.style.color = 'var(--danger-color)';
            }
        }
    }
    
    endCall() {
        // Stop all tracks
        if (this.localStream) {
            this.localStream.getTracks().forEach(track => track.stop());
        }
        
        if (this.remoteStream) {
            this.remoteStream.getTracks().forEach(track => track.stop());
        }
        
        // Close peer connection
        if (this.peerConnection) {
            this.peerConnection.close();
            this.peerConnection = null;
        }
        
        // Stop call timer
        this.stopCallTimer();
        
        // Update session
        if (this.currentSession) {
            Database.update('telehealthSessions', this.currentSession.id, {
                status: 'completed',
                endedAt: new Date().toISOString(),
                duration: this.getCallDuration()
            });
            
            // Create consultation record
            this.createConsultationRecord();
        }
        
        // Reset UI
        document.getElementById('sessions-list').style.display = 'block';
        document.getElementById('telehealth-main').style.display = 'none';
        
        this.currentSession = null;
        this.localStream = null;
        this.remoteStream = null;
        
        Notification.show('Sesi telehealth berakhir', 'info');
    }
    
    startCallTimer() {
        this.callStartTime = new Date();
        this.timerInterval = setInterval(() => {
            this.updateCallTimer();
        }, 1000);
    }
    
    stopCallTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    updateCallTimer() {
        if (!this.callStartTime) return;
        
        const now = new Date();
        const diff = Math.floor((now - this.callStartTime) / 1000);
        
        const hours = Math.floor(diff / 3600);
        const minutes = Math.floor((diff % 3600) / 60);
        const seconds = diff % 60;
        
        const timerElement = document.getElementById('call-timer');
        if (timerElement) {
            if (hours > 0) {
                timerElement.textContent = 
                    `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            } else {
                timerElement.textContent = 
                    `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            }
        }
    }
    
    getCallDuration() {
        if (!this.callStartTime) return 0;
        
        const now = new Date();
        return Math.floor((now - this.callStartTime) / 1000 / 60); // in minutes
    }
    
    switchPanel(panel) {
        // Update tabs
        document.querySelectorAll('.panel-tab').forEach(tab => {
            tab.classList.toggle('active', tab.getAttribute('data-panel') === panel);
        });
        
        // Update content
        document.querySelectorAll('.panel-content').forEach(content => {
            content.classList.toggle('active', content.id === `${panel}-panel`);
        });
    }
    
    sendMessage() {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();
        
        if (!message) return;
        
        const messagesContainer = document.getElementById('chat-messages');
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        
        const messageElement = document.createElement('div');
        messageElement.className = 'chat-message own';
        messageElement.innerHTML = `
            <div class="message-content">${this.escapeHtml(message)}</div>
            <div class="message-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
        `;
        
        messagesContainer.appendChild(messageElement);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        // Clear input
        input.value = '';
        
        // Simulate reply (in real app, this would come from other participant)
        setTimeout(() => {
            this.simulateReply();
        }, 1000);
    }
    
    simulateReply() {
        const replies = [
            'Baik, saya mengerti',
            'Bisa diulaskan lebih detail?',
            'Terima kasih informasinya',
            'Saya rasa itu solusi yang baik',
            'Apakah ada efek samping?',
            'Kapan saya bisa mulai pengobatan?'
        ];
        
        const randomReply = replies[Math.floor(Math.random() * replies.length)];
        const messagesContainer = document.getElementById('chat-messages');
        
        const messageElement = document.createElement('div');
        messageElement.className = 'chat-message other';
        messageElement.innerHTML = `
            <div class="message-content">${randomReply}</div>
            <div class="message-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
        `;
        
        messagesContainer.appendChild(messageElement);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    saveSessionNotes() {
        const notes = document.getElementById('session-notes').value;
        
        if (!this.currentSession) {
            Notification.show('Tidak ada sesi aktif', 'warning');
            return;
        }
        
        // Update session with notes
        Database.update('telehealthSessions', this.currentSession.id, {
            notes: notes,
            updatedAt: new Date().toISOString()
        });
        
        Notification.show('Catatan berhasil disimpan', 'success');
    }
    
    createConsultationRecord() {
        if (!this.currentSession) return;
        
        const notes = document.getElementById('session-notes')?.value || '';
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        
        const consultationRecord = {
            sessionId: this.currentSession.id,
            patientId: this.currentSession.patientId,
            providerId: currentUser.id,
            date: new Date().toISOString().split('T')[0],
            duration: this.getCallDuration(),
            notes: notes,
            type: 'telehealth',
            status: 'completed',
            createdAt: new Date().toISOString()
        };
        
        Database.insert('consultationRecords', consultationRecord);
    }
    
    viewSessionDetails(sessionId) {
        const session = Database.find('telehealthSessions', s => s.id === sessionId);
        const patient = Database.find('patients', p => p.id === session?.patientId);
        
        if (!session) {
            Notification.show('Sesi tidak ditemukan', 'error');
            return;
        }
        
        alert(`
            Detail Sesi Telehealth:
            Pasien: ${patient?.name || 'Unknown'}
            Tanggal: ${DateTimeUtils.formatDateTime(session.createdAt)}
            Durasi: ${session.duration || '30'} menit
            Status: ${this.getSessionStatusLabel(session.status)}
            Alasan: ${session.reason || '-'}
            Catatan: ${session.notes || '-'}
            Kode Sesi: ${session.sessionCode || '-'}
        `);
    }
    
    generateSessionCode() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let code = '';
        for (let i = 0; i < 6; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
    }
    
    getSessionStatusLabel(status) {
        const statuses = {
            'scheduled': 'Terjadwal',
            'waiting': 'Menunggu',
            'active': 'Aktif',
            'completed': 'Selesai',
            'cancelled': 'Dibatalkan'
        };
        return statuses[status] || status;
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}
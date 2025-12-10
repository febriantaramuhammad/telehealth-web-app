class TemplatesModule extends DashboardModule {
    constructor() {
        super();
        this.templates = [];
        this.categories = [
            { id: 'all', name: 'Semua Template' },
            { id: 'clinical', name: 'Klinis' },
            { id: 'compliance', name: 'Kepatuhan' },
            { id: 'billing', name: 'Penagihan' },
            { id: 'forms', name: 'Formulir' },
            { id: 'reports', name: 'Laporan' }
        ];
    }
    
    async load() {
        if (!this.container) return;
        
        this.container.innerHTML = `
            <div class="module-header">
                <h2>Template Digital</h2>
                <div class="module-actions">
                    <button class="btn btn-primary" id="new-template-btn">
                        <i class="fas fa-plus"></i> Template Baru
                    </button>
                    <button class="btn btn-secondary" id="import-template-btn">
                        <i class="fas fa-file-import"></i> Impor
                    </button>
                </div>
            </div>
            
            <div class="templates-container">
                <div class="templates-sidebar">
                    <div class="categories-list">
                        <h4>Kategori</h4>
                        <ul id="categories-list">
                            ${this.categories.map(cat => `
                                <li>
                                    <a href="#" class="category-link ${cat.id === 'all' ? 'active' : ''}" 
                                       data-category="${cat.id}">
                                        ${cat.name}
                                    </a>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                    
                    <div class="recent-templates">
                        <h4>Baru Digunakan</h4>
                        <div id="recent-templates-list">
                            <!-- Recent templates will be loaded here -->
                        </div>
                    </div>
                </div>
                
                <div class="templates-main">
                    <div class="search-filter-bar">
                        <div class="search-box">
                            <i class="fas fa-search"></i>
                            <input type="text" id="template-search" placeholder="Cari template..." class="form-control">
                        </div>
                        <div class="filter-options">
                            <select id="filter-sort" class="form-control-sm">
                                <option value="name">Nama A-Z</option>
                                <option value="recent">Terbaru</option>
                                <option value="popular">Populer</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="templates-grid" id="templates-grid">
                        <!-- Templates will be loaded here -->
                    </div>
                </div>
            </div>
            
            <!-- Template Editor Modal -->
            <div class="modal" id="template-modal" style="max-width: 900px;">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 id="template-modal-title">Template Baru</h3>
                        <button class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="template-form">
                            <input type="hidden" id="template-id" name="id">
                            
                            <div class="form-row">
                                <div class="form-group" style="flex: 2;">
                                    <label for="template-name">Nama Template *</label>
                                    <input type="text" id="template-name" name="name" required>
                                </div>
                                <div class="form-group">
                                    <label for="template-category">Kategori *</label>
                                    <select id="template-category" name="category" required>
                                        <option value="">Pilih kategori</option>
                                        ${this.categories.filter(c => c.id !== 'all').map(cat => `
                                            <option value="${cat.id}">${cat.name}</option>
                                        `).join('')}
                                    </select>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label for="template-description">Deskripsi</label>
                                <textarea id="template-description" name="description" rows="2"></textarea>
                            </div>
                            
                            <div class="form-group">
                                <label for="template-content">Konten Template *</label>
                                <div class="template-toolbar">
                                    <button type="button" class="btn-tool" data-insert="patient-name">
                                        <i class="fas fa-user"></i> Nama Pasien
                                    </button>
                                    <button type="button" class="btn-tool" data-insert="patient-dob">
                                        <i class="fas fa-birthday-cake"></i> Tanggal Lahir
                                    </button>
                                    <button type="button" class="btn-tool" data-insert="date">
                                        <i class="fas fa-calendar"></i> Tanggal
                                    </button>
                                    <button type="button" class="btn-tool" data-insert="time">
                                        <i class="fas fa-clock"></i> Waktu
                                    </button>
                                    <button type="button" class="btn-tool" data-insert="signature">
                                        <i class="fas fa-signature"></i> Tanda Tangan
                                    </button>
                                </div>
                                <textarea id="template-content" name="content" rows="15" required></textarea>
                            </div>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="checkbox">
                                        <input type="checkbox" id="template-system" name="isSystem">
                                        <span>Template Sistem (tidak bisa dihapus)</span>
                                    </label>
                                </div>
                                <div class="form-group">
                                    <label class="checkbox">
                                        <input type="checkbox" id="template-shareable" name="isShareable" checked>
                                        <span>Bisa dibagikan dengan tim</span>
                                    </label>
                                </div>
                            </div>
                            
                            <div class="form-actions">
                                <button type="button" class="btn btn-secondary" id="preview-template">
                                    <i class="fas fa-eye"></i> Preview
                                </button>
                                <button type="button" class="btn btn-secondary" id="test-template">
                                    <i class="fas fa-vial"></i> Test
                                </button>
                                <button type="submit" class="btn btn-primary">
                                    <i class="fas fa-save"></i> Simpan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
            
            <!-- Template Preview Modal -->
            <div class="modal" id="preview-modal" style="max-width: 1000px;">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Preview Template</h3>
                        <button class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="preview-controls">
                            <button class="btn btn-secondary" id="print-preview">
                                <i class="fas fa-print"></i> Cetak
                            </button>
                            <button class="btn btn-secondary" id="download-pdf">
                                <i class="fas fa-file-pdf"></i> Download PDF
                            </button>
                            <button class="btn btn-primary" id="use-template">
                                <i class="fas fa-check"></i> Gunakan Template
                            </button>
                        </div>
                        <div class="preview-content" id="preview-content">
                            <!-- Preview will be rendered here -->
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Test Template Modal -->
            <div class="modal" id="test-modal" style="max-width: 800px;">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Test Template dengan Data Pasien</h3>
                        <button class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="form-group">
                            <label for="test-patient">Pilih Pasien</label>
                            <select id="test-patient" class="form-control">
                                <option value="">Pilih pasien untuk test...</option>
                            </select>
                        </div>
                        <div class="test-preview" id="test-preview">
                            <!-- Test preview will appear here -->
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        await this.loadTemplates();
        this.setupEventListeners();
        this.loadRecentTemplates();
    }
    
    async loadTemplates() {
        this.templates = Database.get('templates');
        this.renderTemplates();
    }
    
    renderTemplates(filteredTemplates = null) {
        const templates = filteredTemplates || this.templates;
        const grid = document.getElementById('templates-grid');
        if (!grid) return;
        
        if (templates.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-file-contract"></i>
                    <h3>Tidak ada template</h3>
                    <p>Buat template baru atau impor template yang sudah ada.</p>
                </div>
            `;
            return;
        }
        
        grid.innerHTML = templates.map(template => `
            <div class="template-card" data-id="${template.id}">
                <div class="template-header">
                    <div class="template-icon">
                        <i class="fas fa-${this.getTemplateIcon(template.category)}"></i>
                    </div>
                    <div class="template-actions">
                        <button class="btn-action use" title="Gunakan">
                            <i class="fas fa-check"></i>
                        </button>
                        <button class="btn-action edit" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        ${!template.isSystem ? `
                            <button class="btn-action delete" title="Hapus">
                                <i class="fas fa-trash"></i>
                            </button>
                        ` : ''}
                    </div>
                </div>
                <div class="template-body">
                    <h4 class="template-title">${template.name}</h4>
                    <p class="template-description">${template.description || 'No description'}</p>
                    <div class="template-meta">
                        <span class="template-category ${template.category}">${this.getCategoryName(template.category)}</span>
                        <span class="template-date">${DateTimeUtils.formatDate(template.createdAt)}</span>
                    </div>
                </div>
                <div class="template-footer">
                    <button class="btn btn-secondary btn-sm preview-btn">
                        <i class="fas fa-eye"></i> Preview
                    </button>
                    <button class="btn btn-primary btn-sm use-btn">
                        <i class="fas fa-check"></i> Gunakan
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    setupEventListeners() {
        // Category filter
        document.querySelectorAll('.category-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const category = link.getAttribute('data-category');
                this.filterByCategory(category);
            });
        });
        
        // Search
        document.getElementById('template-search')?.addEventListener('input', (e) => {
            this.searchTemplates(e.target.value);
        });
        
        // Sort
        document.getElementById('filter-sort')?.addEventListener('change', (e) => {
            this.sortTemplates(e.target.value);
        });
        
        // New template button
        document.getElementById('new-template-btn')?.addEventListener('click', () => {
            this.openTemplateModal();
        });
        
        // Import button
        document.getElementById('import-template-btn')?.addEventListener('click', () => {
            this.importTemplate();
        });
        
        // Template form submission
        document.getElementById('template-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveTemplate();
        });
        
        // Template toolbar buttons
        document.querySelectorAll('.btn-tool').forEach(btn => {
            btn.addEventListener('click', () => {
                this.insertTemplateVariable(btn.getAttribute('data-insert'));
            });
        });
        
        // Preview button
        document.getElementById('preview-template')?.addEventListener('click', () => {
            this.previewTemplate();
        });
        
        // Test button
        document.getElementById('test-template')?.addEventListener('click', () => {
            this.openTestModal();
        });
        
        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.modal').forEach(modal => {
                    modal.classList.remove('active');
                });
            });
        });
        
        // Delegate template card actions
        document.getElementById('templates-grid')?.addEventListener('click', (e) => {
            const card = e.target.closest('.template-card');
            if (!card) return;
            
            const id = card.getAttribute('data-id');
            const template = this.templates.find(t => t.id === id);
            if (!template) return;
            
            const btn = e.target.closest('button');
            if (!btn) return;
            
            if (btn.classList.contains('use-btn') || btn.classList.contains('use')) {
                this.useTemplate(template);
            } else if (btn.classList.contains('preview-btn')) {
                this.previewTemplate(template);
            } else if (btn.classList.contains('edit')) {
                this.editTemplate(template);
            } else if (btn.classList.contains('delete')) {
                this.deleteTemplate(template);
            }
        });
        
        // Test patient selection
        document.getElementById('test-patient')?.addEventListener('change', (e) => {
            this.updateTestPreview(e.target.value);
        });
        
        // Print preview
        document.getElementById('print-preview')?.addEventListener('click', () => {
            this.printTemplate();
        });
        
        // Download PDF (simulated)
        document.getElementById('download-pdf')?.addEventListener('click', () => {
            this.downloadAsPDF();
        });
        
        // Use template from preview
        document.getElementById('use-template')?.addEventListener('click', () => {
            this.useTemplateFromPreview();
        });
    }
    
    filterByCategory(category) {
        // Update active category
        document.querySelectorAll('.category-link').forEach(link => {
            link.classList.toggle('active', link.getAttribute('data-category') === category);
        });
        
        if (category === 'all') {
            this.renderTemplates();
            return;
        }
        
        const filtered = this.templates.filter(t => t.category === category);
        this.renderTemplates(filtered);
    }
    
    searchTemplates(query) {
        if (!query.trim()) {
            this.renderTemplates();
            return;
        }
        
        const filtered = this.templates.filter(template => {
            const searchStr = query.toLowerCase();
            return (
                template.name.toLowerCase().includes(searchStr) ||
                template.description?.toLowerCase().includes(searchStr) ||
                template.category.toLowerCase().includes(searchStr)
            );
        });
        
        this.renderTemplates(filtered);
    }
    
    sortTemplates(sortBy) {
        let sorted = [...this.templates];
        
        switch (sortBy) {
            case 'name':
                sorted.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'recent':
                sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
            case 'popular':
                // For demo, sort by name
                sorted.sort((a, b) => a.name.localeCompare(b.name));
                break;
        }
        
        this.renderTemplates(sorted);
    }
    
    openTemplateModal(template = null) {
        const modal = document.getElementById('template-modal');
        const form = document.getElementById('template-form');
        const title = document.getElementById('template-modal-title');
        
        if (template) {
            // Edit mode
            title.textContent = 'Edit Template';
            form.querySelector('#template-id').value = template.id;
            form.querySelector('#template-name').value = template.name;
            form.querySelector('#template-category').value = template.category;
            form.querySelector('#template-description').value = template.description || '';
            form.querySelector('#template-content').value = template.content;
            form.querySelector('#template-system').checked = template.isSystem || false;
            form.querySelector('#template-shareable').checked = template.isShareable !== false;
        } else {
            // New mode
            title.textContent = 'Template Baru';
            form.reset();
            form.querySelector('#template-id').value = '';
            form.querySelector('#template-system').checked = false;
            form.querySelector('#template-shareable').checked = true;
        }
        
        modal.classList.add('active');
    }
    
    insertTemplateVariable(variable) {
        const textarea = document.getElementById('template-content');
        const cursorPos = textarea.selectionStart;
        const variableText = this.getVariableText(variable);
        
        const text = textarea.value;
        const newText = text.substring(0, cursorPos) + variableText + text.substring(cursorPos);
        
        textarea.value = newText;
        textarea.focus();
        textarea.setSelectionRange(cursorPos + variableText.length, cursorPos + variableText.length);
    }
    
    getVariableText(variable) {
        const variables = {
            'patient-name': '{{PATIENT_NAME}}',
            'patient-dob': '{{PATIENT_DOB}}',
            'date': '{{DATE}}',
            'time': '{{TIME}}',
            'signature': '{{SIGNATURE}}'
        };
        return variables[variable] || `{{${variable.toUpperCase()}}}`;
    }
    
    async saveTemplate() {
        const form = document.getElementById('template-form');
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        if (!data.name || !data.category || !data.content) {
            Notification.show('Harap isi semua field wajib', 'error');
            return;
        }
        
        const templateData = {
            name: data.name,
            category: data.category,
            description: data.description,
            content: data.content,
            isSystem: data.isSystem === 'on',
            isShareable: data.isShareable === 'on',
            updatedAt: new Date().toISOString()
        };
        
        if (data.id) {
            // Update existing template
            templateData.id = data.id;
            Database.update('templates', data.id, templateData);
            Notification.show('Template berhasil diperbarui', 'success');
        } else {
            // Create new template
            templateData.id = Database.generateId();
            templateData.createdAt = new Date().toISOString();
            templateData.usageCount = 0;
            
            Database.insert('templates', templateData);
            Notification.show('Template berhasil dibuat', 'success');
        }
        
        document.getElementById('template-modal').classList.remove('active');
        await this.loadTemplates();
        this.loadRecentTemplates();
    }
    
    editTemplate(template) {
        this.openTemplateModal(template);
    }
    
    deleteTemplate(template) {
        if (template.isSystem) {
            Notification.show('Template sistem tidak bisa dihapus', 'error');
            return;
        }
        
        if (confirm(`Apakah Anda yakin ingin menghapus template "${template.name}"?`)) {
            Database.delete('templates', template.id);
            Notification.show('Template berhasil dihapus', 'success');
            this.loadTemplates();
        }
    }
    
    async previewTemplate(template = null) {
        const content = template ? template.content : document.getElementById('template-content').value;
        
        if (!content.trim()) {
            Notification.show('Template kosong', 'warning');
            return;
        }
        
        // Process template variables for preview
        const processedContent = this.processTemplate(content, this.getSampleData());
        
        const previewModal = document.getElementById('preview-modal');
        const previewContent = document.getElementById('preview-content');
        
        previewContent.innerHTML = `
            <div class="template-preview">
                <div class="preview-header">
                    <h4>${template ? template.name : 'Preview Template'}</h4>
                </div>
                <div class="preview-body">
                    <pre>${this.escapeHtml(processedContent)}</pre>
                </div>
            </div>
        `;
        
        // Store current template data for later use
        this.currentPreviewTemplate = template || {
            content: content,
            name: template ? template.name : 'Custom Template'
        };
        
        previewModal.classList.add('active');
    }
    
    openTestModal() {
        this.loadPatientsForTest();
        document.getElementById('test-modal').classList.add('active');
    }
    
    loadPatientsForTest() {
        const patients = Database.get('patients');
        const select = document.getElementById('test-patient');
        if (!select) return;
        
        select.innerHTML = '<option value="">Pilih pasien untuk test...</option>' +
            patients.map(patient => `
                <option value="${patient.id}">${patient.name}</option>
            `).join('');
    }
    
    updateTestPreview(patientId) {
        if (!patientId) {
            document.getElementById('test-preview').innerHTML = '';
            return;
        }
        
        const patient = Database.find('patients', p => p.id === patientId);
        const templateContent = document.getElementById('template-content').value;
        
        if (!patient || !templateContent) return;
        
        const testData = {
            patientName: patient.name,
            patientDOB: patient.dateOfBirth ? DateTimeUtils.formatDate(patient.dateOfBirth) : 'N/A',
            date: DateTimeUtils.formatDate(new Date()),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            signature: '________________________'
        };
        
        const processedContent = this.processTemplate(templateContent, testData);
        
        document.getElementById('test-preview').innerHTML = `
            <div class="test-result">
                <h5>Hasil Test dengan Data Pasien:</h5>
                <div class="test-content">
                    <pre>${this.escapeHtml(processedContent)}</pre>
                </div>
            </div>
        `;
    }
    
    useTemplate(template) {
        // Record usage
        if (template.usageCount !== undefined) {
            Database.update('templates', template.id, {
                usageCount: (template.usageCount || 0) + 1,
                lastUsed: new Date().toISOString()
            });
        }
        
        // Open in editor or create document
        this.openTemplateForUse(template);
    }
    
    openTemplateForUse(template) {
        // Create a new clinical note or document using this template
        const templateData = {
            title: `New ${template.name}`,
            content: template.content,
            templateId: template.id,
            type: 'clinical_note',
            status: 'draft',
            createdAt: new Date().toISOString()
        };
        
        const newDocument = Database.insert('documents', templateData);
        
        // Redirect to documents module or open editor
        Notification.show(`Template "${template.name}" siap digunakan`, 'success');
        
        // In a real app, you would open the document editor here
        // For demo, show preview
        this.previewTemplate(template);
    }
    
    useTemplateFromPreview() {
        if (!this.currentPreviewTemplate) return;
        
        const template = this.currentPreviewTemplate;
        this.useTemplate(template);
        document.getElementById('preview-modal').classList.remove('active');
    }
    
    printTemplate() {
        const printContent = document.getElementById('preview-content').innerHTML;
        const printWindow = window.open('', '_blank');
        
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Print Template</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; margin: 20px; }
                    pre { white-space: pre-wrap; font-family: inherit; }
                    .print-header { text-align: center; margin-bottom: 30px; }
                </style>
            </head>
            <body>
                <div class="print-header">
                    <h2>${this.currentPreviewTemplate?.name || 'Document'}</h2>
                    <p>Generated on ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}</p>
                </div>
                ${printContent}
            </body>
            </html>
        `);
        
        printWindow.document.close();
        printWindow.print();
    }
    
    downloadAsPDF() {
        // This is a simulation - in a real app, you would use a PDF generation library
        Notification.show('Download PDF sedang diproses... (Simulasi)', 'info');
        
        // Simulate PDF download
        setTimeout(() => {
            const content = this.processTemplate(
                this.currentPreviewTemplate?.content || '', 
                this.getSampleData()
            );
            
            const blob = new Blob([content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${this.currentPreviewTemplate?.name || 'document'}.txt`;
            a.click();
            URL.revokeObjectURL(url);
            
            Notification.show('File berhasil didownload (simulasi)', 'success');
        }, 1500);
    }
    
    importTemplate() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json,.txt';
        input.style.display = 'none';
        
        input.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    let templateData;
                    
                    if (file.name.endsWith('.json')) {
                        templateData = JSON.parse(event.target.result);
                    } else {
                        // Assume text file with template content
                        templateData = {
                            name: file.name.replace(/\.[^/.]+$/, ""),
                            content: event.target.result,
                            category: 'clinical',
                            description: 'Imported template'
                        };
                    }
                    
                    // Validate and save template
                    if (!templateData.name || !templateData.content) {
                        throw new Error('Template must have name and content');
                    }
                    
                    templateData.id = Database.generateId();
                    templateData.createdAt = new Date().toISOString();
                    templateData.updatedAt = new Date().toISOString();
                    
                    Database.insert('templates', templateData);
                    Notification.show('Template berhasil diimpor', 'success');
                    this.loadTemplates();
                    
                } catch (error) {
                    Notification.show('Error mengimpor template: ' + error.message, 'error');
                }
            };
            
            reader.readAsText(file);
        });
        
        document.body.appendChild(input);
        input.click();
        document.body.removeChild(input);
    }
    
    loadRecentTemplates() {
        const container = document.getElementById('recent-templates-list');
        if (!container) return;
        
        const recent = this.templates
            .filter(t => t.lastUsed)
            .sort((a, b) => new Date(b.lastUsed) - new Date(a.lastUsed))
            .slice(0, 5);
        
        if (recent.length === 0) {
            container.innerHTML = '<p class="text-muted">Belum ada template digunakan</p>';
            return;
        }
        
        container.innerHTML = recent.map(template => `
            <div class="recent-template" data-id="${template.id}">
                <div class="recent-template-icon">
                    <i class="fas fa-${this.getTemplateIcon(template.category)}"></i>
                </div>
                <div class="recent-template-info">
                    <div class="recent-template-name">${template.name}</div>
                    <div class="recent-template-date">${DateTimeUtils.formatDate(template.lastUsed)}</div>
                </div>
            </div>
        `).join('');
        
        // Add click listeners
        container.querySelectorAll('.recent-template').forEach(item => {
            item.addEventListener('click', () => {
                const id = item.getAttribute('data-id');
                const template = this.templates.find(t => t.id === id);
                if (template) {
                    this.useTemplate(template);
                }
            });
        });
    }
    
    processTemplate(content, data) {
        let processed = content;
        
        // Replace variables with data
        Object.entries(data).forEach(([key, value]) => {
            const regex = new RegExp(`{{${key.toUpperCase()}}}`, 'g');
            processed = processed.replace(regex, value);
        });
        
        // Replace generic patient variables
        processed = processed.replace(/{{PATIENT_NAME}}/g, data.patientName || 'N/A');
        processed = processed.replace(/{{PATIENT_DOB}}/g, data.patientDOB || 'N/A');
        processed = processed.replace(/{{DATE}}/g, data.date || DateTimeUtils.formatDate(new Date()));
        processed = processed.replace(/{{TIME}}/g, data.time || new Date().toLocaleTimeString());
        processed = processed.replace(/{{SIGNATURE}}/g, data.signature || '________________________');
        
        return processed;
    }
    
    getSampleData() {
        return {
            patientName: 'John Doe',
            patientDOB: '15 Maret 1985',
            date: DateTimeUtils.formatDate(new Date()),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            signature: '________________________'
        };
    }
    
    getTemplateIcon(category) {
        const icons = {
            'clinical': 'file-medical',
            'compliance': 'shield-alt',
            'billing': 'file-invoice-dollar',
            'forms': 'file-signature',
            'reports': 'chart-bar'
        };
        return icons[category] || 'file';
    }
    
    getCategoryName(categoryId) {
        const category = this.categories.find(c => c.id === categoryId);
        return category ? category.name : categoryId;
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}
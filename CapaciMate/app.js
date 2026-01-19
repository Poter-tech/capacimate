// CapaciMate Core Application Logic
const App = {
    assessments: [
        { id: 1, title: "Technical Proficiency", completed: false },
        { id: 2, title: "Leadership Skills", completed: true }
    ],

    trainingModules: [
        { id: 101, title: "Project Management Fundamentals", type: "e-learning", duration: "2h", badge: "pm-basic" },
        { id: 102, title: "Advanced JavaScript", type: "video", duration: "4h", badge: "js-advanced" }
    ],

    init() {
        document.addEventListener('DOMContentLoaded', () => {
            // Set up navigation
            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.addEventListener('click', this.handleNavigation);
            });

            // Show initial module
            this.switchModule('dashboard');
            
            // Initialize core features
            this.dashboard.renderAssessments();
            this.dashboard.renderTrainingModules();
            this.collaboration.init();
        });
    },

    handleNavigation(e) {
        const module = e.target.dataset.module;
        App.switchModule(module);
    },

    switchModule(moduleId) {
        // Update UI state
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.module === moduleId);
        });

        // Update module visibility
        document.querySelectorAll('.dashboard-section').forEach(section => {
            section.classList.toggle('active-module', section.id === moduleId);
        });
    },

    dashboard: {
        renderAssessments() {
        const container = document.getElementById('assessment-list');
        container.innerHTML = this.assessments.map(assessment => `
            <div class="training-card">
                <h3>${assessment.title}</h3>
                <div class="status">${assessment.completed ? '✅ Completed' : '⏳ Pending'}</div>
            </div>
        `).join('');
    },

        renderTrainingModules() {
        const container = document.getElementById('training-modules');
        container.innerHTML = this.trainingModules.map(module => `
            <div class="training-card">
                <h3>${module.title}</h3>
                <div class="meta">
                    <span>📚 ${module.type}</span>
                    <span>⏱️ ${module.duration}</span>
                </div>
            </div>
        `).join('');
    }
    },

    library: {
        docs: {
            plans: [
                { name: "Startup Business Plan Template", type: "docx", size: "2.1 MB" },
                { name: "Financial Projections Guide", type: "pdf", size: "1.4 MB" }
            ],
            contracts: [
                { name: "NDA Template", type: "docx", size: "0.8 MB" },
                { name: "Employment Agreement", type: "pdf", size: "1.2 MB" }
            ],
            sop: [
                { name: "Quality Control Process", type: "pdf", size: "0.9 MB" },
                { name: "Inventory Management SOP", type: "docx", size: "1.6 MB" }
            ]
        },

        renderDocuments() {
            // Render documents into library sections
            this.renderCategory('plans', '.doc-category:nth-child(1) .doc-list');
            this.renderCategory('contracts', '.doc-category:nth-child(2) .doc-list');
            this.renderCategory('sop', '.doc-category:nth-child(3) .doc-list');
        },

        renderCategory(category, selector) {
            const container = document.querySelector(selector);
            container.innerHTML = this.docs[category].map(doc => `
                <div class="doc-item">
                    <i class="fas fa-file-${doc.type === 'pdf' ? 'pdf' : 'word'}"></i>
                    <div>
                        <div>${doc.name}</div>
                        <small>${doc.type.toUpperCase()} • ${doc.size}</small>
                    </div>
                </div>
            `).join('');
        }
    },

    marketplace: {
        vendors: [
            { name: "Tech Strategy Pros", category: "Technology", rating: 4.9 },
            { name: "Ops Excellence Co", category: "Operations", rating: 4.7 },
            { name: "Growth Advisory Ltd", category: "Strategy", rating: 4.8 }
        ],

        init() {
            this.renderVendors();
            document.querySelector('.category-filter').addEventListener('change', () => this.renderVendors());
            document.querySelector('.vendor-filter input').addEventListener('input', (e) => this.handleSearch(e.target.value));
        },

        renderVendors(filter = '') {
            const container = document.querySelector('.vendor-list');
            const category = document.querySelector('.category-filter').value;
            
            const filtered = this.vendors.filter(v =>
                (category === 'All Categories' || v.category === category) &&
                v.name.toLowerCase().includes(filter.toLowerCase())
            );

            container.innerHTML = filtered.map(vendor => `
                <div class="vendor-card">
                    <h3>${vendor.name}</h3>
                    <div class="meta">
                        <span>${vendor.category}</span>
                        <span>⭐ ${vendor.rating}/5</span>
                    </div>
                    <button class="contact-btn">Contact Expert</button>
                </div>
            `).join('');
        },

        handleSearch(query) {
            this.renderVendors(query);
        }
    },

    collaboration: {
        drawing: false,
        lastPos: { x: 0, y: 0 },

        init() {
            this.initChat();
            this.initWhiteboard();
            this.initVideo();
        },

        initVideo() {
            navigator.mediaDevices.getUserMedia({ video: true })
                .then(stream => {
                    const video = document.createElement('video');
                    video.srcObject = stream;
                    video.muted = true;
                    video.play();
                    document.querySelector('.video-feed').appendChild(video);
                })
                .catch(console.error);
        },

        initChat() {
            const input = document.querySelector('.chat-input');
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    const message = input.value.trim();
                    if (message) {
                        this.sendMessage(message);
                        input.value = '';
                    }
                }
            });
        },

        sendMessage(text) {
            const messages = document.querySelector('.chat-messages');
            const msgDiv = document.createElement('div');
            msgDiv.className = 'chat-message';
            msgDiv.innerHTML = `
                <div class="message-bubble">
                    <div class="message-text">${text}</div>
                    <div class="message-time">${new Date().toLocaleTimeString()}</div>
                </div>
            `;
            messages.appendChild(msgDiv);
            messages.scrollTop = messages.scrollHeight;
        },

        initWhiteboard() {
            const canvas = document.getElementById('whiteboard');
            const ctx = canvas.getContext('2d');
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;

            canvas.addEventListener('mousedown', (e) => this.startDrawing(e, ctx));
            canvas.addEventListener('mousemove', (e) => this.draw(e, ctx));
            canvas.addEventListener('mouseup', () => this.stopDrawing());
            canvas.addEventListener('mouseout', () => this.stopDrawing());
        },

        startDrawing(e, ctx) {
            this.drawing = true;
            const rect = e.target.getBoundingClientRect();
            this.lastPos = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top
            };
            ctx.beginPath();
        },

        draw(e, ctx) {
            if (!this.drawing) return;
            const rect = e.target.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.strokeStyle = '#2c3e50';

            ctx.moveTo(this.lastPos.x, this.lastPos.y);
            ctx.lineTo(x, y);
            ctx.stroke();

            this.lastPos = { x, y };
        },

        stopDrawing() {
            this.drawing = false;
        }
    }
};

// Initialize application
App.init();
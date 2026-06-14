// CRE Portal Application Engine

// Global App State Wrapper
class CREApp {
    constructor() {
        this.state = {
            students: [],
            faculty: [],
            classes: [],
            attendance: [], // List of { classId, studentId, status: 'present' | 'absent' }
            payments: []    // List of { id, studentId, amount, date }
        };
        
        this.activeTab = 'dashboard';
        this.charts = {
            attendance: null,
            fees: null
        };
        
        // Bind UI Elements
        this.initDOMElements();
        // Bind Event Listeners
        this.initEventListeners();
        // Load Data (Local Storage or Mock)
        this.loadState();
        // Render Initial Dashboard
        this.renderAll();
    }

    initDOMElements() {
        // Navigation Buttons
        this.navLinks = document.querySelectorAll('.nav-link');
        this.tabPanes = document.querySelectorAll('.tab-pane');
        
        // Heading Text
        this.tabTitle = document.getElementById('current-tab-title');
        this.tabDesc = document.getElementById('current-tab-desc');
        
        // Stats Cards
        this.statStudents = document.getElementById('stats-total-students');
        this.statFaculty = document.getElementById('stats-total-faculty');
        this.statAttendance = document.getElementById('stats-attendance-rate');
        this.statFees = document.getElementById('stats-total-fees');
        this.statFeesPending = document.getElementById('stats-fees-pending');

        // Modal Elements
        this.studentModal = document.getElementById('student-modal');
        this.facultyModal = document.getElementById('faculty-modal');
        this.classModal = document.getElementById('class-modal');
        this.paymentModal = document.getElementById('payment-modal');

        // Form Elements
        this.studentForm = document.getElementById('student-form');
        this.facultyForm = document.getElementById('faculty-form');
        this.classForm = document.getElementById('class-form');
        this.paymentForm = document.getElementById('payment-form');

        // Dropdowns & Selects
        this.classFacultySelect = document.getElementById('class-faculty');
        this.attendanceClassSelect = document.getElementById('attendance-class-select');
        
        // Table Bodies
        this.studentsTableBody = document.getElementById('students-table-body');
        this.facultyTableBody = document.getElementById('faculty-table-body');
        this.classesTableBody = document.getElementById('classes-table-body');
        this.attendanceTableBody = document.getElementById('attendance-mark-table-body');
        this.feesTableBody = document.getElementById('fees-table-body');
        
        // Search & Filter Controls
        this.studentSearch = document.getElementById('student-search-input');
        this.feesSearch = document.getElementById('fees-search-input');
        this.feeFilter = document.getElementById('fee-filter');

        // Buttons
        this.resetBtn = document.getElementById('reset-mock-data-btn');
        this.addStudentBtn = document.getElementById('add-student-btn');
        this.addFacultyBtn = document.getElementById('add-faculty-btn');
        this.logClassBtn = document.getElementById('log-class-btn');
        
        // Attendance Section Controls
        this.attendanceTableCard = document.getElementById('attendance-table-card');
        this.attendancePlaceholder = document.getElementById('attendance-placeholder');
        this.selectedSessionBadge = document.getElementById('selected-session-info-badge');
        this.markAllPresentBtn = document.getElementById('mark-all-present-btn');
        this.saveAttendanceBtn = document.getElementById('save-attendance-btn');
        this.attendanceStatsInline = document.getElementById('attendance-stats-inline');
        
        // Fee Tracking Cards
        this.feeStatTarget = document.getElementById('fee-stat-target');
        this.feeStatPaid = document.getElementById('fee-stat-paid');
        this.feeStatOutstanding = document.getElementById('fee-stat-outstanding');
    }

    initEventListeners() {
        // Tab switching
        this.navLinks.forEach(link => {
            link.addEventListener('click', () => {
                const tabId = link.getAttribute('data-tab');
                this.switchTab(tabId);
            });
        });

        // Search inputs
        if (this.studentSearch) {
            this.studentSearch.addEventListener('input', () => this.renderStudents());
        }
        if (this.feesSearch) {
            this.feesSearch.addEventListener('input', () => this.renderFees());
        }
        if (this.feeFilter) {
            this.feeFilter.addEventListener('change', () => this.renderFees());
        }

        // Student Modal Open & Submit
        if (this.addStudentBtn) {
            this.addStudentBtn.addEventListener('click', () => this.openStudentModal());
        }
        document.getElementById('close-student-modal-btn')?.addEventListener('click', () => this.closeModal('student'));
        document.getElementById('cancel-student-modal-btn')?.addEventListener('click', () => this.closeModal('student'));
        this.studentForm?.addEventListener('submit', (e) => this.handleStudentSubmit(e));

        // Faculty Modal Open & Submit
        if (this.addFacultyBtn) {
            this.addFacultyBtn.addEventListener('click', () => this.openFacultyModal());
        }
        document.getElementById('close-faculty-modal-btn')?.addEventListener('click', () => this.closeModal('faculty'));
        document.getElementById('cancel-faculty-modal-btn')?.addEventListener('click', () => this.closeModal('faculty'));
        this.facultyForm?.addEventListener('submit', (e) => this.handleFacultySubmit(e));

        // Class Modal Open & Submit
        if (this.logClassBtn) {
            this.logClassBtn.addEventListener('click', () => this.openClassModal());
        }
        document.getElementById('close-class-modal-btn')?.addEventListener('click', () => this.closeModal('class'));
        document.getElementById('cancel-class-modal-btn')?.addEventListener('click', () => this.closeModal('class'));
        this.classForm?.addEventListener('submit', (e) => this.handleClassSubmit(e));

        // Payment Modal Close & Submit
        document.getElementById('close-payment-modal-btn')?.addEventListener('click', () => this.closeModal('payment'));
        document.getElementById('cancel-payment-modal-btn')?.addEventListener('click', () => this.closeModal('payment'));
        this.paymentForm?.addEventListener('submit', (e) => this.handlePaymentSubmit(e));

        // Attendance dropdown listener
        if (this.attendanceClassSelect) {
            this.attendanceClassSelect.addEventListener('change', () => this.handleAttendanceClassSelect());
        }
        if (this.markAllPresentBtn) {
            this.markAllPresentBtn.addEventListener('click', () => this.markAllStudentsPresent());
        }
        if (this.saveAttendanceBtn) {
            this.saveAttendanceBtn.addEventListener('click', () => this.saveAttendanceRecords());
        }

        // Global data reset
        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', () => {
                if(confirm('Are you sure you want to reset all data to default mock records? Any custom updates will be lost.')) {
                    this.clearState();
                    this.loadMockData();
                    this.saveState();
                    this.renderAll();
                    this.showToast('Data reset to default mock registry.');
                }
            });
        }
    }

    // --- Tab Switching Logic ---
    switchTab(tabId) {
        this.activeTab = tabId;
        
        // Toggle Active Link Styling
        this.navLinks.forEach(link => {
            if (link.getAttribute('data-tab') === tabId) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        // Toggle Active Pane Visibility
        this.tabPanes.forEach(pane => {
            if (pane.id === `${tabId}-pane`) {
                pane.classList.add('active');
            } else {
                pane.classList.remove('active');
            }
        });

        // Update Headers
        const titles = {
            'dashboard': { t: 'Dashboard', d: 'Overview of Continuous Religious Education Portal' },
            'students': { t: 'Students Registry', d: 'Manage registered students and update details' },
            'faculty': { t: 'Faculty & Classes', d: 'Manage faculty instructors and logged class sessions' },
            'attendance': { t: 'Attendance Marker', d: 'Mark student presence for each class log' },
            'fees': { t: 'Fees Tracking', d: 'Track required and paid course fees' }
        };

        if (titles[tabId]) {
            this.tabTitle.textContent = titles[tabId].t;
            this.tabDesc.textContent = titles[tabId].d;
        }

        // Tab-specific rendering
        if (tabId === 'dashboard') {
            this.renderDashboard();
        } else if (tabId === 'students') {
            this.renderStudents();
        } else if (tabId === 'faculty') {
            this.renderFaculty();
            this.renderClasses();
        } else if (tabId === 'attendance') {
            this.populateAttendanceClassDropdown();
            this.handleAttendanceClassSelect();
        } else if (tabId === 'fees') {
            this.renderFees();
        }
    }

    // --- State Storage Management ---
    loadState() {
        try {
            const data = localStorage.getItem('cre_portal_state');
            if (data) {
                this.state = JSON.parse(data);
                // Basic validations
                if (!this.state.students) this.state.students = [];
                if (!this.state.faculty) this.state.faculty = [];
                if (!this.state.classes) this.state.classes = [];
                if (!this.state.attendance) this.state.attendance = [];
                if (!this.state.payments) this.state.payments = [];
            } else {
                this.loadMockData();
            }
        } catch (error) {
            console.error("Failed to load local storage state", error);
            this.loadMockData();
        }
    }

    saveState() {
        try {
            localStorage.setItem('cre_portal_state', JSON.stringify(this.state));
        } catch (error) {
            console.error("Failed to save state to local storage", error);
            this.showToast("Local Storage full. Data might not persist.", "error");
        }
    }

    clearState() {
        this.state = {
            students: [],
            faculty: [],
            classes: [],
            attendance: [],
            payments: []
        };
        localStorage.removeItem('cre_portal_state');
    }

    // Load rich sample data to show app in action immediately
    loadMockData() {
        // 1. Mock Faculty
        this.state.faculty = [
            { id: 'f-1', name: 'Father Thomas', subject: 'Biblical Studies', contact: '+91 99887 76655' },
            { id: 'f-2', name: 'Sister Maria', subject: 'Church History', contact: '+91 99887 76644' },
            { id: 'f-3', name: 'Deacon Joseph', subject: 'Liturgy & Prayer', contact: '+91 99887 76633' },
            { id: 'f-4', name: 'Prof. Anna Kurian', subject: 'Ethics & Morality', contact: '+91 99887 76622' }
        ];

        // 2. Mock Students (with required fee structure)
        this.state.students = [
            { id: 's-101', name: 'John Doe', age: 12, place: 'Kochi, Kerala', contact: '9876543210', school: 'St. Mary\'s High School', parentName: 'Robert Doe', parentNumber: '9876543211', requiredFee: 5000 },
            { id: 's-102', name: 'Sarah Smith', age: 10, place: 'Aluva, Ernakulam', contact: '9876543212', school: 'Carmel Public School', parentName: 'Jane Smith', parentNumber: '9876543213', requiredFee: 6000 },
            { id: 's-103', name: 'David Miller', age: 11, place: 'Kakkanad, Kochi', contact: '9876543214', school: 'Rajagiri Public School', parentName: 'Michael Miller', parentNumber: '9876543215', requiredFee: 5000 },
            { id: 's-104', name: 'Maria Jones', age: 13, place: 'Edappally, Kochi', contact: '9876543216', school: 'St. Teresa\'s Convent School', parentName: 'Emily Jones', parentNumber: '9876543217', requiredFee: 5000 },
            { id: 's-105', name: 'James Wilson', age: 14, place: 'Kalamassery, Kochi', contact: '9876543218', school: 'Model High School', parentName: 'David Wilson', parentNumber: '9876543219', requiredFee: 6000 },
            { id: 's-106', name: 'Anna Taylor', age: 9, place: 'Fort Kochi, Kerala', contact: '9876543220', school: 'Delta Study School', parentName: 'Susan Taylor', parentNumber: '9876543221', requiredFee: 5000 }
        ];

        // 3. Mock Payments
        this.state.payments = [
            { id: 'p-1', studentId: 's-101', amount: 5000, date: '2026-05-10' }, // Fully paid
            { id: 'p-2', studentId: 's-102', amount: 3000, date: '2026-05-12' }, // Partially paid
            { id: 'p-3', studentId: 's-104', amount: 5000, date: '2026-05-14' }, // Fully paid
            { id: 'p-4', studentId: 's-105', amount: 1500, date: '2026-05-15' }, // Partially paid
            { id: 'p-5', studentId: 's-106', amount: 5000, date: '2026-05-16' }  // Fully paid
            // David Miller (s-103) has unpaid balance
        ];

        // 4. Mock Class Logs
        this.state.classes = [
            { id: 'c-1', date: '2026-06-05', facultyId: 'f-1', facultyName: 'Father Thomas', subject: 'Introduction to Old Testament' },
            { id: 'c-2', date: '2026-06-08', facultyId: 'f-2', facultyName: 'Sister Maria', subject: 'Early Church Apostles' },
            { id: 'c-3', date: '2026-06-10', facultyId: 'f-3', facultyName: 'Deacon Joseph', subject: 'Structure of the Holy Mass' },
            { id: 'c-4', date: '2026-06-12', facultyId: 'f-4', facultyName: 'Prof. Anna Kurian', subject: 'Christian Virtues in Daily Life' }
        ];

        // 5. Mock Attendance Logs
        // Class 1 (c-1): All present except s-103 (David Miller)
        this.state.attendance.push(
            { classId: 'c-1', studentId: 's-101', status: 'present' },
            { classId: 'c-1', studentId: 's-102', status: 'present' },
            { classId: 'c-1', studentId: 's-103', status: 'absent' },
            { classId: 'c-1', studentId: 's-104', status: 'present' },
            { classId: 'c-1', studentId: 's-105', status: 'present' },
            { classId: 'c-1', studentId: 's-106', status: 'present' }
        );

        // Class 2 (c-2): All present
        this.state.attendance.push(
            { classId: 'c-2', studentId: 's-101', status: 'present' },
            { classId: 'c-2', studentId: 's-102', status: 'present' },
            { classId: 'c-2', studentId: 's-103', status: 'present' },
            { classId: 'c-2', studentId: 's-104', status: 'present' },
            { classId: 'c-2', studentId: 's-105', status: 'present' },
            { classId: 'c-2', studentId: 's-106', status: 'present' }
        );

        // Class 3 (c-3): s-102 & s-105 absent
        this.state.attendance.push(
            { classId: 'c-3', studentId: 's-101', status: 'present' },
            { classId: 'c-3', studentId: 's-102', status: 'absent' },
            { classId: 'c-3', studentId: 's-103', status: 'present' },
            { classId: 'c-3', studentId: 's-104', status: 'present' },
            { classId: 'c-3', studentId: 's-105', status: 'absent' },
            { classId: 'c-3', studentId: 's-106', status: 'present' }
        );

        // Class 4 (c-4): s-103 absent
        this.state.attendance.push(
            { classId: 'c-4', studentId: 's-101', status: 'present' },
            { classId: 'c-4', studentId: 's-102', status: 'present' },
            { classId: 'c-4', studentId: 's-103', status: 'absent' },
            { classId: 'c-4', studentId: 's-104', status: 'present' },
            { classId: 'c-4', studentId: 's-105', status: 'present' },
            { classId: 'c-4', studentId: 's-106', status: 'present' }
        );
    }

    // Helper to render lists dynamically based on what page they are on
    renderAll() {
        this.renderDashboard();
        this.renderStudents();
        this.renderFaculty();
        this.renderClasses();
        this.populateAttendanceClassDropdown();
        this.renderFees();
    }

    // --- Dashboard Rendering & Analytics Calculations ---
    renderDashboard() {
        // 1. Calculate Stats values
        const totalStudentsCount = this.state.students.length;
        const totalFacultyCount = this.state.faculty.length;
        
        // Attendance rate calculation
        let attendanceRateText = '0%';
        let attendanceRateVal = 0;
        if (this.state.attendance.length > 0) {
            const presents = this.state.attendance.filter(a => a.status === 'present').length;
            attendanceRateVal = Math.round((presents / this.state.attendance.length) * 100);
            attendanceRateText = `${attendanceRateVal}%`;
        }

        // Fees metrics
        let totalPaid = 0;
        let totalRequired = 0;
        this.state.students.forEach(s => {
            totalRequired += parseFloat(s.requiredFee || 0);
        });
        this.state.payments.forEach(p => {
            totalPaid += parseFloat(p.amount || 0);
        });
        const outstandingAmount = totalRequired - totalPaid;

        // Populate header metrics
        this.statStudents.textContent = totalStudentsCount;
        this.statFaculty.textContent = totalFacultyCount;
        this.statAttendance.textContent = attendanceRateText;
        this.statFees.textContent = `₹${totalPaid.toLocaleString('en-IN')}`;
        this.statFeesPending.textContent = `₹${outstandingAmount.toLocaleString('en-IN')} Pending`;

        // Render Recent lists on dashboard
        this.renderDashboardRecentClasses();
        this.renderDashboardStudentRanking();
        
        // Load Charts
        this.initCharts(attendanceRateVal, totalPaid, outstandingAmount);
    }

    renderDashboardRecentClasses() {
        const recentClassesDiv = document.getElementById('dashboard-recent-classes');
        if (!recentClassesDiv) return;

        // Sort classes by date descending
        const sortedClasses = [...this.state.classes].sort((a,b) => new Date(b.date) - new Date(a.date));
        const recent = sortedClasses.slice(0, 4);

        if (recent.length === 0) {
            recentClassesDiv.innerHTML = `<p style="padding:10px; color:var(--text-muted); font-size:0.9rem;">No class sessions logged yet.</p>`;
            return;
        }

        let html = '';
        recent.forEach(c => {
            // Calculate attendance percentage for this specific class
            const classAtt = this.state.attendance.filter(a => a.classId === c.id);
            let classPercentage = 'N/A';
            let statusClass = 'attendance-mid';
            if (classAtt.length > 0) {
                const presentCount = classAtt.filter(a => a.status === 'present').length;
                const percentage = Math.round((presentCount / classAtt.length) * 100);
                classPercentage = `${percentage}%`;
                statusClass = percentage >= 85 ? 'attendance-high' : (percentage < 60 ? 'attendance-low' : 'attendance-mid');
            }

            const formattedDate = new Date(c.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

            html += `
                <div class="recent-item">
                    <div class="item-details">
                        <h4>${c.subject}</h4>
                        <p>${c.facultyName} • ${formattedDate}</p>
                    </div>
                    <div class="item-meta">
                        <span class="${statusClass}">${classPercentage} Present</span>
                    </div>
                </div>
            `;
        });
        recentClassesDiv.innerHTML = html;
    }

    renderDashboardStudentRanking() {
        const studentRankingDiv = document.getElementById('dashboard-student-attendance');
        if (!studentRankingDiv) return;

        if (this.state.students.length === 0) {
            studentRankingDiv.innerHTML = `<p style="padding:10px; color:var(--text-muted); font-size:0.9rem;">No students registered yet.</p>`;
            return;
        }

        // Calculate attendance rate for each student
        const studentStats = this.state.students.map(student => {
            const studentLogs = this.state.attendance.filter(a => a.studentId === student.id);
            let rate = 100; // default to 100 if no classes logged
            let attendanceString = 'No classes';
            if (studentLogs.length > 0) {
                const presents = studentLogs.filter(a => a.status === 'present').length;
                rate = Math.round((presents / studentLogs.length) * 100);
                attendanceString = `${presents}/${studentLogs.length} classes`;
            }
            return {
                id: student.id,
                name: student.name,
                place: student.place,
                rate: rate,
                attendanceString: attendanceString
            };
        });

        // Sort by rate descending, take top 4
        studentStats.sort((a, b) => b.rate - a.rate);
        const topStudents = studentStats.slice(0, 4);

        let html = '';
        topStudents.forEach(st => {
            let statusClass = 'attendance-high';
            if (st.rate < 60) statusClass = 'attendance-low';
            else if (st.rate < 85) statusClass = 'attendance-mid';

            html += `
                <div class="recent-item">
                    <div class="item-details">
                        <h4>${st.name}</h4>
                        <p>${st.place} • ${st.attendanceString}</p>
                    </div>
                    <div class="item-meta">
                        <span class="${statusClass}">${st.rate}% Rate</span>
                    </div>
                </div>
            `;
        });
        studentRankingDiv.innerHTML = html;
    }

    // Initialize Charts (Chart.js)
    initCharts(attendanceOverall, totalPaid, totalPending) {
        // Destroy existing instances if they exist to prevent bugs
        if (this.charts.attendance) {
            this.charts.attendance.destroy();
        }
        if (this.charts.fees) {
            this.charts.fees.destroy();
        }

        const attendanceCtx = document.getElementById('attendanceChart');
        const feesCtx = document.getElementById('feesChart');
        if (!attendanceCtx || !feesCtx) return;

        // --- CHART 1: Attendance Trend for each logged class session ---
        const lastClasses = [...this.state.classes].sort((a,b) => new Date(a.date) - new Date(b.date)).slice(-5);
        const labels = lastClasses.map(c => c.subject.length > 15 ? c.subject.substring(0, 15) + '...' : c.subject);
        const dataValues = lastClasses.map(c => {
            const classLogs = this.state.attendance.filter(a => a.classId === c.id);
            if (classLogs.length === 0) return 0;
            const presents = classLogs.filter(a => a.status === 'present').length;
            return Math.round((presents / classLogs.length) * 100);
        });

        this.charts.attendance = new Chart(attendanceCtx.getContext('2d'), {
            type: 'bar',
            data: {
                labels: labels.length > 0 ? labels : ['No Data'],
                datasets: [{
                    label: 'Attendance %',
                    data: dataValues.length > 0 ? dataValues : [0],
                    backgroundColor: 'rgba(16, 185, 129, 0.25)',
                    borderColor: '#10b981',
                    borderWidth: 2,
                    borderRadius: 6,
                    barThickness: 30
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { color: '#94a3b8', font: { family: 'Inter' } }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#94a3b8', font: { family: 'Inter' } }
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });

        // --- CHART 2: Fees collection doughnut ---
        this.charts.fees = new Chart(feesCtx.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: ['Fees Collected (₹)', 'Pending (₹)'],
                datasets: [{
                    data: [totalPaid, totalPending],
                    backgroundColor: ['rgba(16, 185, 129, 0.7)', 'rgba(239, 68, 68, 0.6)'],
                    borderColor: ['#10b981', '#ef4444'],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#cbd5e1',
                            font: { family: 'Inter', size: 12 },
                            padding: 20
                        }
                    }
                },
                cutout: '65%'
            }
        });
    }

    // --- Student Registry View Controller ---
    renderStudents() {
        const searchVal = this.studentSearch.value.toLowerCase().trim();
        this.studentsTableBody.innerHTML = '';

        const filtered = this.state.students.filter(s => {
            return s.name.toLowerCase().includes(searchVal) ||
                   s.place.toLowerCase().includes(searchVal) ||
                   s.school.toLowerCase().includes(searchVal);
        });

        if (filtered.length === 0) {
            this.studentsTableBody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align: center; color: var(--text-muted); padding: 40px 0;">
                        No students found matching your search.
                    </td>
                </tr>
            `;
            return;
        }

        filtered.forEach(s => {
            // Determine Student Fee Status Badge
            const totalRequired = parseFloat(s.requiredFee || 0);
            const totalPaid = this.getStudentTotalPaid(s.id);
            const balance = totalRequired - totalPaid;

            let badgeHtml = '';
            if (balance <= 0) {
                badgeHtml = `<span class="badge badge-green">Paid</span>`;
            } else if (totalPaid > 0) {
                badgeHtml = `<span class="badge badge-orange">Partial</span>`;
            } else {
                badgeHtml = `<span class="badge badge-red">Unpaid</span>`;
            }

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong style="color:var(--primary-color)">${s.id}</strong></td>
                <td>
                    <span class="table-student-name">${s.name}</span>
                    <span class="table-student-subtext">${s.school}</span>
                </td>
                <td>${s.age} yrs</td>
                <td>${s.place}</td>
                <td>${s.contact}</td>
                <td>${s.school}</td>
                <td>
                    <div>${s.parentName}</div>
                    <div style="font-size:0.75rem; color:var(--text-muted)">${s.parentNumber}</div>
                </td>
                <td>
                    ${badgeHtml}
                    <div style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">Bal: ₹${balance}</div>
                </td>
                <td>
                    <div class="action-buttons-cell">
                        <button class="btn btn-outline btn-sm" onclick="app.editStudent('${s.id}')">
                            Update
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="app.deleteStudent('${s.id}')">
                            Delete
                        </button>
                    </div>
                </td>
            `;
            this.studentsTableBody.appendChild(tr);
        });
    }

    // Helper functions for student fee stats
    getStudentTotalPaid(studentId) {
        return this.state.payments
            .filter(p => p.studentId === studentId)
            .reduce((sum, curr) => sum + parseFloat(curr.amount || 0), 0);
    }

    getStudentLastPaymentDate(studentId) {
        const studentPayments = this.state.payments.filter(p => p.studentId === studentId);
        if (studentPayments.length === 0) return 'None';
        
        // Sort descending and get first date
        const sorted = [...studentPayments].sort((a,b) => new Date(b.date) - new Date(a.date));
        return new Date(sorted[0].date).toLocaleDateString('en-IN');
    }

    // --- Student Actions ---
    openStudentModal(studentId = null) {
        const title = document.getElementById('student-modal-title');
        const form = this.studentForm;
        form.reset();

        if (studentId) {
            // Edit Student Mode
            title.textContent = 'Update Student Details';
            const s = this.state.students.find(student => student.id === studentId);
            if (!s) return;

            document.getElementById('student-form-id').value = s.id;
            document.getElementById('student-name').value = s.name;
            document.getElementById('student-age').value = s.age;
            document.getElementById('student-place').value = s.place;
            document.getElementById('student-contact').value = s.contact;
            document.getElementById('student-school').value = s.school;
            document.getElementById('student-parent-name').value = s.parentName;
            document.getElementById('student-parent-number').value = s.parentNumber;
            document.getElementById('student-required-fee').value = s.requiredFee;
            
            // For editing, disable editing the historical initial payments from here 
            // to prevent inconsistency, or set it to paid amount. Let's make initial paid match total paid.
            const paidAmt = this.getStudentTotalPaid(s.id);
            document.getElementById('student-initial-paid').value = paidAmt;
            document.getElementById('student-initial-paid').disabled = true;
        } else {
            // Register Student Mode
            title.textContent = 'Register New Student';
            document.getElementById('student-form-id').value = '';
            document.getElementById('student-initial-paid').disabled = false;
            document.getElementById('student-required-fee').value = '5000';
            document.getElementById('student-initial-paid').value = '0';
        }

        this.studentModal.classList.add('active');
    }

    closeModal(modalName) {
        if (modalName === 'student') this.studentModal.classList.remove('active');
        if (modalName === 'faculty') this.facultyModal.classList.remove('active');
        if (modalName === 'class') this.classModal.classList.remove('active');
        if (modalName === 'payment') this.paymentModal.classList.remove('active');
    }

    handleStudentSubmit(e) {
        e.preventDefault();
        
        const formId = document.getElementById('student-form-id').value;
        const name = document.getElementById('student-name').value.trim();
        const age = parseInt(document.getElementById('student-age').value);
        const place = document.getElementById('student-place').value.trim();
        const contact = document.getElementById('student-contact').value.trim();
        const school = document.getElementById('student-school').value.trim();
        const parentName = document.getElementById('student-parent-name').value.trim();
        const parentNumber = document.getElementById('student-parent-number').value.trim();
        const requiredFee = parseFloat(document.getElementById('student-required-fee').value);
        const initialPaid = parseFloat(document.getElementById('student-initial-paid').value || 0);

        if (initialPaid > requiredFee) {
            this.showToast('Initial payment cannot exceed the total required fee.', 'error');
            return;
        }

        if (formId) {
            // Update Student
            const index = this.state.students.findIndex(s => s.id === formId);
            if (index !== -1) {
                // Check if name changed to update attendance logs/payment labels if any, but since ids are used, it will be fine!
                this.state.students[index] = {
                    ...this.state.students[index],
                    name, age, place, contact, school, parentName, parentNumber, requiredFee
                };
                this.showToast('Student details updated successfully.');
            }
        } else {
            // Add Student
            const studentId = `s-${Date.now().toString().slice(-4)}`;
            const newStudent = {
                id: studentId,
                name, age, place, contact, school, parentName, parentNumber, requiredFee
            };
            this.state.students.push(newStudent);

            // Log Initial Payment if > 0
            if (initialPaid > 0) {
                const paymentId = `p-${Date.now().toString().slice(-4)}`;
                this.state.payments.push({
                    id: paymentId,
                    studentId: studentId,
                    amount: initialPaid,
                    date: new Date().toISOString().split('T')[0]
                });
            }
            this.showToast(`Registered student: ${name}`);
        }

        this.saveState();
        this.closeModal('student');
        this.renderStudents();
    }

    editStudent(studentId) {
        this.openStudentModal(studentId);
    }

    deleteStudent(studentId) {
        if (confirm('Are you sure you want to remove this student? All attendance history and fee records will be deleted as well.')) {
            // Remove Student
            this.state.students = this.state.students.filter(s => s.id !== studentId);
            // Remove Payments
            this.state.payments = this.state.payments.filter(p => p.studentId !== studentId);
            // Remove Attendance
            this.state.attendance = this.state.attendance.filter(a => a.studentId !== studentId);
            
            this.saveState();
            this.renderStudents();
            this.showToast('Student profile deleted.');
        }
    }

    // --- Faculty Registry View Controller ---
    renderFaculty() {
        this.facultyTableBody.innerHTML = '';
        
        if (this.state.faculty.length === 0) {
            this.facultyTableBody.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center; color: var(--text-muted); padding: 20px 0;">
                        No faculty logged.
                    </td>
                </tr>
            `;
            return;
        }

        this.state.faculty.forEach(f => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong style="color:var(--text-main)">${f.name}</strong></td>
                <td><span class="badge badge-blue">${f.subject}</span></td>
                <td>${f.contact}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="app.deleteFaculty('${f.id}')">
                        Delete
                    </button>
                </td>
            `;
            this.facultyTableBody.appendChild(tr);
        });

        // Re-populate selects
        this.populateFacultyDropdowns();
    }

    openFacultyModal() {
        this.facultyForm.reset();
        document.getElementById('faculty-form-id').value = '';
        this.facultyModal.classList.add('active');
    }

    handleFacultySubmit(e) {
        e.preventDefault();
        
        const name = document.getElementById('faculty-name').value.trim();
        const subject = document.getElementById('faculty-subject').value.trim();
        const contact = document.getElementById('faculty-contact').value.trim();
        
        const facultyId = `f-${Date.now().toString().slice(-4)}`;
        const newFaculty = { id: facultyId, name, subject, contact };
        
        this.state.faculty.push(newFaculty);
        this.saveState();
        
        this.closeModal('faculty');
        this.renderFaculty();
        this.showToast(`Faculty added: ${name}`);
    }

    deleteFaculty(facultyId) {
        const instructor = this.state.faculty.find(f => f.id === facultyId);
        if (!instructor) return;

        if (confirm(`Are you sure you want to remove ${instructor.name}? (Note: Existing logged classes for this instructor will remain, but the faculty profile will be removed)`)) {
            this.state.faculty = this.state.faculty.filter(f => f.id !== facultyId);
            this.saveState();
            this.renderFaculty();
            this.showToast('Faculty profile deleted.');
        }
    }

    populateFacultyDropdowns() {
        if (!this.classFacultySelect) return;
        
        this.classFacultySelect.innerHTML = `<option value="">-- Choose Instructor --</option>`;
        this.state.faculty.forEach(f => {
            const opt = document.createElement('option');
            opt.value = f.id;
            opt.textContent = `${f.name} (${f.subject})`;
            this.classFacultySelect.appendChild(opt);
        });
    }

    // --- Class Logging View Controller ---
    renderClasses() {
        this.classesTableBody.innerHTML = '';
        
        if (this.state.classes.length === 0) {
            this.classesTableBody.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center; color: var(--text-muted); padding: 20px 0;">
                        No classes conducted yet.
                    </td>
                </tr>
            `;
            return;
        }

        // Sort descending by date
        const sorted = [...this.state.classes].sort((a,b) => new Date(b.date) - new Date(a.date));

        sorted.forEach(c => {
            const formattedDate = new Date(c.date).toLocaleDateString('en-IN', {
                year: 'numeric', month: 'short', day: 'numeric'
            });

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${formattedDate}</td>
                <td><strong style="color:var(--primary-color)">${c.subject}</strong></td>
                <td>${c.facultyName}</td>
                <td>
                    <div class="action-buttons-cell">
                        <button class="btn btn-outline btn-sm" onclick="app.editClass('${c.id}')">
                            Edit
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="app.deleteClass('${c.id}')">
                            Delete
                        </button>
                    </div>
                </td>
            `;
            this.classesTableBody.appendChild(tr);
        });
    }

    openClassModal(classId = null) {
        this.classForm.reset();
        
        // Default class date to today
        document.getElementById('class-date').value = new Date().toISOString().split('T')[0];

        if (classId) {
            const c = this.state.classes.find(cls => cls.id === classId);
            if (!c) return;

            document.getElementById('class-form-id').value = c.id;
            document.getElementById('class-date').value = c.date;
            document.getElementById('class-faculty').value = c.facultyId;
            document.getElementById('class-subject').value = c.subject;
            document.getElementById('class-modal-title').textContent = 'Edit Class Session';
        } else {
            document.getElementById('class-form-id').value = '';
            document.getElementById('class-modal-title').textContent = 'Log Class Session';
        }

        this.classModal.classList.add('active');
    }

    handleClassSubmit(e) {
        e.preventDefault();
        
        const formId = document.getElementById('class-form-id').value;
        const date = document.getElementById('class-date').value;
        const facultyId = document.getElementById('class-faculty').value;
        const subject = document.getElementById('class-subject').value.trim();

        const facultyMember = this.state.faculty.find(f => f.id === facultyId);
        const facultyName = facultyMember ? facultyMember.name : 'Unknown Faculty';

        if (formId) {
            // Edit Log
            const index = this.state.classes.findIndex(c => c.id === formId);
            if (index !== -1) {
                this.state.classes[index] = {
                    ...this.state.classes[index],
                    date, facultyId, facultyName, subject
                };
                this.showToast('Class log updated.');
            }
        } else {
            // Add Log
            const newClassId = `c-${Date.now().toString().slice(-4)}`;
            const newClass = {
                id: newClassId,
                date, facultyId, facultyName, subject
            };
            this.state.classes.push(newClass);
            this.showToast(`Logged Class: ${subject}`);
        }

        this.saveState();
        this.closeModal('class');
        this.renderClasses();
        
        // If they were on attendance page, update dropdown
        this.populateAttendanceClassDropdown();
    }

    editClass(classId) {
        this.openClassModal(classId);
    }

    deleteClass(classId) {
        if (confirm('Are you sure you want to delete this class log? All associated student attendance records for this day will be deleted too.')) {
            this.state.classes = this.state.classes.filter(c => c.id !== classId);
            this.state.attendance = this.state.attendance.filter(a => a.classId !== classId);
            
            this.saveState();
            this.renderClasses();
            this.showToast('Class log and attendance history deleted.');
            this.populateAttendanceClassDropdown();
        }
    }

    // --- Attendance View Controller ---
    populateAttendanceClassDropdown() {
        if (!this.attendanceClassSelect) return;

        const currentVal = this.attendanceClassSelect.value;
        this.attendanceClassSelect.innerHTML = `<option value="">-- Choose a Session --</option>`;
        
        // Sort classes by date descending
        const sorted = [...this.state.classes].sort((a,b) => new Date(b.date) - new Date(a.date));

        sorted.forEach(c => {
            const formattedDate = new Date(c.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
            const opt = document.createElement('option');
            opt.value = c.id;
            opt.textContent = `${formattedDate} - ${c.subject} (${c.facultyName})`;
            this.attendanceClassSelect.appendChild(opt);
        });

        // Restore value if still exists
        if (this.state.classes.some(c => c.id === currentVal)) {
            this.attendanceClassSelect.value = currentVal;
        }
    }

    handleAttendanceClassSelect() {
        const classId = this.attendanceClassSelect.value;

        if (!classId) {
            this.attendanceTableCard.style.display = 'none';
            this.attendancePlaceholder.style.display = 'flex';
            this.selectedSessionBadge.textContent = 'Select a class to mark attendance';
            return;
        }

        this.attendanceTableCard.style.display = 'block';
        this.attendancePlaceholder.style.display = 'none';

        const cls = this.state.classes.find(c => c.id === classId);
        const formattedDate = new Date(cls.date).toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' });
        this.selectedSessionBadge.innerHTML = `<strong>Session:</strong> ${cls.subject} | <strong>Teacher:</strong> ${cls.facultyName} | <strong>Date:</strong> ${formattedDate}`;

        this.renderAttendanceMarkTable(classId);
    }

    renderAttendanceMarkTable(classId) {
        this.attendanceTableBody.innerHTML = '';

        if (this.state.students.length === 0) {
            this.attendanceTableBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 40px 0;">
                        No students registered. Register students in the "Students" tab first.
                    </td>
                </tr>
            `;
            this.attendanceStatsInline.textContent = '0 Present, 0 Absent';
            return;
        }

        // Get existing logs for this class
        const existingLogs = this.state.attendance.filter(a => a.classId === classId);
        
        let presentCount = 0;
        let absentCount = 0;

        this.state.students.forEach(student => {
            // Find status if saved, default to 'present' for ease of marking
            const log = existingLogs.find(l => l.studentId === student.id);
            const status = log ? log.status : 'present';

            if (status === 'present') presentCount++;
            else absentCount++;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <span class="table-student-name">${student.name}</span>
                    <span class="table-student-subtext">${student.school}</span>
                </td>
                <td>${student.place}</td>
                <td>${student.parentName} (${student.parentNumber})</td>
                <td>
                    <div class="attendance-switch">
                        <label>
                            <input type="radio" name="att-${student.id}" value="present" ${status === 'present' ? 'checked' : ''} onchange="app.updateAttendanceInlineStats()">
                            <span class="attendance-radio-label radio-present-label">Present</span>
                        </label>
                        <label>
                            <input type="radio" name="att-${student.id}" value="absent" ${status === 'absent' ? 'checked' : ''} onchange="app.updateAttendanceInlineStats()">
                            <span class="attendance-radio-label radio-absent-label">Absent</span>
                        </label>
                    </div>
                </td>
                <td>
                    <span class="status-indicator-badge badge-${status === 'present' ? 'green' : 'red'}" id="badge-ind-${student.id}">
                        ${status === 'present' ? 'Present' : 'Absent'}
                    </span>
                </td>
            `;
            this.attendanceTableBody.appendChild(tr);
        });

        this.attendanceStatsInline.textContent = `${presentCount} Present, ${absentCount} Absent`;
    }

    updateAttendanceInlineStats() {
        let presents = 0;
        let absents = 0;

        this.state.students.forEach(student => {
            const radio = document.querySelector(`input[name="att-${student.id}"]:checked`);
            const badge = document.getElementById(`badge-ind-${student.id}`);
            if (radio) {
                const status = radio.value;
                if (status === 'present') {
                    presents++;
                    if (badge) {
                        badge.className = 'status-indicator-badge badge-green';
                        badge.textContent = 'Present';
                    }
                } else {
                    absents++;
                    if (badge) {
                        badge.className = 'status-indicator-badge badge-red';
                        badge.textContent = 'Absent';
                    }
                }
            }
        });

        this.attendanceStatsInline.textContent = `${presents} Present, ${absents} Absent`;
    }

    markAllStudentsPresent() {
        this.state.students.forEach(student => {
            const radioPresent = document.querySelector(`input[name="att-${student.id}"][value="present"]`);
            if (radioPresent) {
                radioPresent.checked = true;
            }
        });
        this.updateAttendanceInlineStats();
        this.showToast('All students checked as present.');
    }

    saveAttendanceRecords() {
        const classId = this.attendanceClassSelect.value;
        if (!classId) return;

        // Clear existing attendance records for this specific classId
        this.state.attendance = this.state.attendance.filter(a => a.classId !== classId);

        // Gather statuses and add to state
        this.state.students.forEach(student => {
            const radio = document.querySelector(`input[name="att-${student.id}"]:checked`);
            const status = radio ? radio.value : 'present';
            this.state.attendance.push({
                classId: classId,
                studentId: student.id,
                status: status
            });
        });

        this.saveState();
        this.showToast('Attendance records saved successfully.');
        this.renderDashboard(); // Re-render stats in dashboard
    }

    // --- Fees Tracker View Controller ---
    renderFees() {
        this.feesTableBody.innerHTML = '';
        
        let totalRequired = 0;
        let totalPaid = 0;

        // Get calculations for cards
        this.state.students.forEach(s => {
            totalRequired += parseFloat(s.requiredFee || 0);
        });
        this.state.payments.forEach(p => {
            totalPaid += parseFloat(p.amount || 0);
        });

        const outstanding = totalRequired - totalPaid;

        this.feeStatTarget.textContent = `₹${totalRequired.toLocaleString('en-IN')}`;
        this.feeStatPaid.textContent = `₹${totalPaid.toLocaleString('en-IN')}`;
        this.feeStatOutstanding.textContent = `₹${outstanding.toLocaleString('en-IN')}`;

        // Render Table Row Entries
        const searchVal = this.feesSearch.value.toLowerCase().trim();
        const filterVal = this.feeFilter.value; // 'all', 'paid', 'partial', 'unpaid'

        const filtered = this.state.students.filter(s => {
            const totalStudentPaid = this.getStudentTotalPaid(s.id);
            const remaining = s.requiredFee - totalStudentPaid;
            let status = 'unpaid';
            if (remaining <= 0) status = 'paid';
            else if (totalStudentPaid > 0) status = 'partial';

            const matchesSearch = s.name.toLowerCase().includes(searchVal);
            const matchesFilter = filterVal === 'all' || status === filterVal;

            return matchesSearch && matchesFilter;
        });

        if (filtered.length === 0) {
            this.feesTableBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 40px 0;">
                        No student fee records found.
                    </td>
                </tr>
            `;
            return;
        }

        filtered.forEach(s => {
            const paid = this.getStudentTotalPaid(s.id);
            const bal = s.requiredFee - paid;
            const lastPayDate = this.getStudentLastPaymentDate(s.id);

            let statusBadge = '';
            if (bal <= 0) statusBadge = `<span class="badge badge-green">Paid</span>`;
            else if (paid > 0) statusBadge = `<span class="badge badge-orange">Partial</span>`;
            else statusBadge = `<span class="badge badge-red">Unpaid</span>`;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong style="color:var(--text-main)">${s.name}</strong></td>
                <td>₹${s.requiredFee.toLocaleString('en-IN')}</td>
                <td style="color:var(--primary-color); font-weight:600">₹${paid.toLocaleString('en-IN')}</td>
                <td style="${bal > 0 ? 'color:var(--danger-color); font-weight:600' : 'color:var(--text-muted)'}">₹${bal.toLocaleString('en-IN')}</td>
                <td>${statusBadge}</td>
                <td>${lastPayDate}</td>
                <td>
                    <button class="btn btn-primary btn-sm" onclick="app.openPaymentModal('${s.id}')" ${bal <= 0 ? 'disabled' : ''}>
                        Record Payment
                    </button>
                </td>
            `;
            this.feesTableBody.appendChild(tr);
        });
    }

    openPaymentModal(studentId) {
        const s = this.state.students.find(student => student.id === studentId);
        if (!s) return;

        const paid = this.getStudentTotalPaid(studentId);
        const bal = s.requiredFee - paid;

        document.getElementById('payment-student-id').value = studentId;
        document.getElementById('payment-student-name').textContent = s.name;
        document.getElementById('payment-total-required').textContent = `₹${s.requiredFee.toLocaleString('en-IN')}`;
        document.getElementById('payment-already-paid').textContent = `₹${paid.toLocaleString('en-IN')}`;
        document.getElementById('payment-outstanding-bal').textContent = `₹${bal.toLocaleString('en-IN')}`;
        document.getElementById('payment-amount').value = bal;
        document.getElementById('payment-amount').max = bal; // Don't let pay more than outstanding
        document.getElementById('payment-date').value = new Date().toISOString().split('T')[0];

        this.paymentModal.classList.add('active');
    }

    handlePaymentSubmit(e) {
        e.preventDefault();
        
        const studentId = document.getElementById('payment-student-id').value;
        const amount = parseFloat(document.getElementById('payment-amount').value);
        const date = document.getElementById('payment-date').value;

        const s = this.state.students.find(st => st.id === studentId);
        const paid = this.getStudentTotalPaid(studentId);
        const bal = s.requiredFee - paid;

        if (amount <= 0 || amount > bal) {
            this.showToast('Invalid payment amount entered.', 'error');
            return;
        }

        const paymentId = `p-${Date.now().toString().slice(-4)}`;
        this.state.payments.push({
            id: paymentId,
            studentId,
            amount,
            date
        });

        this.saveState();
        this.closeModal('payment');
        this.renderFees();
        this.showToast(`Logged ₹${amount} payment for ${s.name}`);
    }

    // --- Toast Alerts Engine ---
    showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type === 'error' ? 'toast-error' : (type === 'warning' ? 'toast-warning' : '')}`;
        toast.innerHTML = `
            <span>${message}</span>
            <button class="toast-close">&times;</button>
        `;

        container.appendChild(toast);

        // Auto close after 3.5s
        const autoClose = setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s forwards';
            toast.addEventListener('animationend', () => toast.remove());
        }, 3500);

        // Close on click
        toast.querySelector('.toast-close').addEventListener('click', () => {
            clearTimeout(autoClose);
            toast.remove();
        });
    }
}

// Global initialization
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new CREApp();
    window.app = app; // Expose to window for inline HTML onclick handlers
});

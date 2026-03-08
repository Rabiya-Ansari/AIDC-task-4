/**
 * The Smart Sentinel - Core Logic
 */

// Initial App State
const state = {
    currentUser: null,
    currentView: 'login', // login, admin-dashboard, student-dashboard
};

// Application Init
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    setupDataLayer();
    renderView();
}

/**
 * Data Layer (LocalStorage)
 */
function setupDataLayer() {
    // Hardcode Admin credentials on first run
    if (!localStorage.getItem('sentinel_users')) {
        const initialUsers = [{
            id: 'ADMIN',
            role: 'admin',
            name: 'System Administrator',
            password: 'admin' // Simple hardcoded password for Admin
        }];
        localStorage.setItem('sentinel_users', JSON.stringify(initialUsers));
    }

    if (!localStorage.getItem('sentinel_sessions')) {
        localStorage.setItem('sentinel_sessions', JSON.stringify([]));
    }
}

function getUsers() {
    return JSON.parse(localStorage.getItem('sentinel_users') || '[]');
}

function saveUser(user) {
    const users = getUsers();
    users.push(user);
    localStorage.setItem('sentinel_users', JSON.stringify(users));
}

function getSessions() {
    return JSON.parse(localStorage.getItem('sentinel_sessions') || '[]');
}

function saveSession(session) {
    const sessions = getSessions();
    sessions.push(session);
    localStorage.setItem('sentinel_sessions', JSON.stringify(sessions));
}

function updateSession(sessionId, updates) {
    const sessions = getSessions();
    const index = sessions.findIndex(s => s.id === sessionId);
    if (index !== -1) {
        sessions[index] = { ...sessions[index], ...updates };
        localStorage.setItem('sentinel_sessions', JSON.stringify(sessions));
    }
}

/**
 * View Router/Renderer
 */
function renderView() {
    const appEl = document.getElementById('app');
    
    // Check session
    const activeUserId = sessionStorage.getItem('activeUserId');
    if (activeUserId && !state.currentUser) {
        state.currentUser = getUsers().find(u => u.id === activeUserId);
        if (state.currentUser) {
            state.currentView = state.currentUser.role === 'admin' ? 'admin-dashboard' : 'student-dashboard';
        }
    }

    if (!state.currentUser) {
        state.currentView = 'login';
    }

    appEl.innerHTML = '';

    switch (state.currentView) {
        case 'login':
            appEl.innerHTML = getLoginHTML();
            setupLoginHandlers();
            break;
        case 'admin-dashboard':
            appEl.innerHTML = getAdminDashboardHTML();
            setupAdminHandlers();
            break;
        case 'student-dashboard':
            appEl.innerHTML = getStudentDashboardHTML();
            setupStudentHandlers();
            break;
    }
}

/**
 * Login Module
 */
function getLoginHTML() {
    return `
        <div class="flex-grow flex items-center justify-center animate-fade-in z-10 relative">
            <div class="glass-panel p-8 rounded-2xl w-full max-w-md relative overflow-hidden shadow-2xl">
                <!-- Decorative element -->
                <div class="absolute top-0 right-0 w-32 h-32 bg-brand-500/20 rounded-bl-full -z-10 blur-2xl"></div>
                <div class="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/20 rounded-tr-full -z-10 blur-2xl"></div>
                
                <div class="text-center mb-8 relative z-10">
                    <div class="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 text-white mb-6 shadow-lg shadow-brand-500/30">
                        <i class="fa-solid fa-shield-halved text-4xl mt-1"></i>
                    </div>
                    <h1 class="text-3xl font-bold tracking-tight text-white mb-2">Smart Sentinel</h1>
                    <p class="text-slate-400 font-medium tracking-wide uppercase text-xs">Digital Identity System</p>
                </div>

                <form id="loginForm" class="space-y-5 relative z-10">
                    <div>
                        <label class="block text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider">User ID / Name</label>
                        <div class="relative group">
                            <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-brand-400 text-slate-500">
                                <i class="fa-solid fa-user"></i>
                            </div>
                            <input type="text" id="loginId" required class="glass-input block w-full pl-11 pr-4 py-3 sm:text-sm rounded-xl" placeholder="e.g. ADMIN">
                        </div>
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider">Password</label>
                        <div class="relative group">
                            <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-brand-400 text-slate-500">
                                <i class="fa-solid fa-lock"></i>
                            </div>
                            <input type="password" id="loginPassword" required class="glass-input block w-full pl-11 pr-4 py-3 sm:text-sm rounded-xl" placeholder="••••••••">
                        </div>
                    </div>
                    
                    <button type="submit" class="btn-primary w-full flex justify-center py-3.5 px-4 rounded-xl text-sm font-semibold text-white shadow-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 focus:ring-offset-slate-900 mt-8 gap-2 items-center tracking-wide">
                        Secure Authentication <i class="fa-solid fa-arrow-right"></i>
                    </button>
                    
                    <div id="loginError" class="text-red-400 bg-red-500/10 border border-red-500/20 p-3 rounded-lg text-sm text-center mt-4 hidden backdrop-blur-sm">
                        <i class="fa-solid fa-circle-exclamation mr-2"></i>Invalid credentials
                    </div>
                </form>
            </div>
        </div>
    `;
}

function setupLoginHandlers() {
    const form = document.getElementById('loginForm');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const idVal = document.getElementById('loginId').value.trim();
        const passVal = document.getElementById('loginPassword').value;
        
        const users = getUsers();
        let user = users.find(u => u.id.toLowerCase() === idVal.toLowerCase() || u.name.toLowerCase() === idVal.toLowerCase());
        
        if (user && user.password === passVal) {
            sessionStorage.setItem('activeUserId', user.id);
            state.currentUser = user;
            state.currentView = user.role === 'admin' ? 'admin-dashboard' : 'student-dashboard';
            
            showToast('Authentication Successful', 'success');
            renderView();
        } else {
            document.getElementById('loginError').classList.remove('hidden');
        }
    });
}

function performLogout() {
    if (state.currentUser && state.currentUser.role === 'student' && window.userSessionManager) {
         window.userSessionManager.endSession();
    }
    sessionStorage.removeItem('activeUserId');
    state.currentUser = null;
    state.currentView = 'login';
    renderView();
    showToast('Session securely terminated', 'info');
}

/**
 * Toast Notifications
 */
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    
    let icon = 'fa-info-circle text-blue-400';
    let border = 'border-blue-500/50';
    if (type === 'success') { icon = 'fa-shield-check text-emerald-400'; border = 'border-emerald-500/50'; }
    if (type === 'error') { icon = 'fa-shield-xmark text-red-400'; border = 'border-red-500/50'; }
    if (type === 'warning') { icon = 'fa-triangle-exclamation text-amber-400'; border = 'border-amber-500/50'; }

    toast.className = `glass-card border-l-4 ${border} p-4 rounded-xl shadow-2xl flex items-center gap-4 animate-fade-in transition-all duration-300 translate-y-0 opacity-100 min-w-[300px] backdrop-blur-xl`;
    toast.innerHTML = `
        <i class="fa-solid ${icon} text-xl bg-white/5 p-2 rounded-lg"></i>
        <p class="text-sm text-slate-200 font-medium tracking-wide">${message}</p>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px) scale(0.95)';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

/**
 * Admin Module
 */
function getAdminDashboardHTML() {
    const sessions = getSessions();
    const users = getUsers().filter(u => u.role === 'student');

    // Generate Session Table Rows
    const sessionRows = sessions.sort((a,b) => b.startTime - a.startTime).map(s => {
        const student = users.find(u => u.id === s.userId);
        const name = student ? student.name : (s.userId === 'ADMIN' ? 'Administrator' : s.userId);
        const durationStr = s.endTime 
            ? ((s.endTime - s.startTime) / 1000 / 60).toFixed(1) + ' min' 
            : '<span class="pulse-glow text-emerald-300">Active</span>';
        
        return `
            <tr class="border-b border-white/5 hover:bg-white/5 transition-colors group">
                <td class="py-3 px-4 flex items-center gap-3">
                    ${student && student.photo ? `<img src="${student.photo}" class="w-8 h-8 rounded-xl object-cover border border-white/10 group-hover:border-brand-400/50 transition-colors">` : `<div class="w-8 h-8 rounded-xl bg-slate-700 flex items-center justify-center text-[10px]"><i class="fa-solid fa-user"></i></div>`}
                    <span class="font-medium text-slate-200 group-hover:text-brand-300 transition-colors">${name}</span>
                </td>
                <td class="py-3 px-4 text-slate-400 text-sm">${new Date(s.startTime).toLocaleString([], {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'})}</td>
                <td class="py-3 px-4 text-slate-400 text-sm">${s.endTime ? new Date(s.endTime).toLocaleString([], {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'}) : '-'}</td>
                <td class="py-3 px-4">
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide ${s.endTime ? 'bg-slate-500/10 text-slate-300 border border-slate-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'}">
                        ${s.endTime ? '<i class="fa-solid fa-clock-rotate-left"></i> ' + durationStr : '<i class="fa-solid fa-circle-play animate-pulse"></i> Live Session'}
                    </span>
                </td>
            </tr>
        `;
    }).join('');

    return `
        <div class="w-full flex flex-col gap-6 animate-fade-in relative z-10 sm:max-w-6xl mx-auto">
            <!-- Header -->
            <header class="glass-card rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-2xl relative overflow-hidden">
                <div class="absolute inset-0 bg-gradient-to-r from-brand-600/10 to-transparent pointer-events-none"></div>
                <div class="flex items-center gap-5 relative z-10">
                    <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white shadow-lg shadow-brand-500/30">
                        <i class="fa-solid fa-user-shield text-2xl"></i>
                    </div>
                    <div>
                        <h2 class="text-2xl font-bold text-white tracking-tight">Admin Portal</h2>
                        <p class="text-sm text-brand-200/80 font-medium">System Administrator Control Center</p>
                    </div>
                </div>
                <button onclick="performLogout()" class="px-5 py-2.5 rounded-xl text-sm font-semibold bg-white/5 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 text-slate-200 border border-white/10 transition-all flex items-center gap-2 relative z-10 group">
                    <i class="fa-solid fa-right-from-bracket group-hover:-translate-x-1 transition-transform"></i> Secure Logout
                </button>
            </header>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-grow">
                <!-- Registration Flow Column -->
                <div class="lg:col-span-4 flex flex-col gap-6">
                    <!-- Registration Form -->
                    <div class="glass-panel p-6 rounded-2xl flex-shrink-0 relative overflow-hidden group shadow-2xl">
                        <!-- Holographic glow -->
                        <div class="absolute -top-10 -right-10 w-40 h-40 bg-brand-500/10 rounded-full blur-3xl group-hover:bg-brand-400/20 transition-all duration-700"></div>
                        <div class="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
                            <i class="fa-solid fa-user-plus text-brand-400 bg-brand-500/10 p-2.5 rounded-xl"></i>
                            <h3 class="text-lg font-bold text-white tracking-wide">Enroll Student</h3>
                        </div>
                        <form id="registerForm" class="space-y-4 relative z-10">
                            <div>
                                <label class="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Full Name</label>
                                <input type="text" id="regName" required class="glass-input block w-full px-4 py-2.5 text-sm rounded-xl" placeholder="John Doe">
                            </div>
                            <div>
                                <label class="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Unique Student ID</label>
                                <input type="text" id="regId" required class="glass-input block w-full px-4 py-2.5 text-sm rounded-xl" placeholder="STU-12345">
                            </div>
                            <div>
                                <label class="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Program</label>
                                <input type="text" id="regCourse" required class="glass-input block w-full px-4 py-2.5 text-sm rounded-xl" placeholder="Computer Science">
                            </div>
                            <div>
                                <label class="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Profile Photo</label>
                                <input type="file" id="regPhoto" accept="image/*" class="glass-input block w-full px-3 py-2 text-sm rounded-xl file:mr-4 file:py-1.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-white/10 file:text-white hover:file:bg-white/20 transition-all cursor-pointer">
                            </div>
                            <button type="submit" class="btn-primary w-full py-3.5 rounded-xl text-sm font-bold text-white flex justify-center items-center gap-2 mt-6 shadow-lg shadow-brand-500/20 tracking-wide">
                                <i class="fa-solid fa-fingerprint"></i> Generate Identity
                            </button>
                        </form>
                    </div>

                    <!-- Generated ID Card Preview -->
                    <div id="idCardPreviewContainer" class="hidden animate-fade-in relative z-10 id-card-container mb-6">
                        <div class="id-card rounded-3xl p-6 text-white shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                            <div class="hologram-overlay rounded-3xl"></div>
                            
                            <div class="flex justify-between items-start mb-5 relative z-10">
                                <div class="flex items-center gap-3">
                                    <div class="bg-white/10 p-2 rounded-lg backdrop-blur-md">
                                        <i class="fa-solid fa-shield-halved text-brand-300 text-xl"></i>
                                    </div>
                                    <div>
                                        <div class="text-[10px] uppercase font-bold tracking-[0.2em] text-brand-200 leading-tight">Smart Sentinel</div>
                                        <div class="text-[12px] font-semibold text-white uppercase tracking-wider">Global ID Card</div>
                                    </div>
                                </div>
                                <i class="fa-brands fa-nfc-symbol text-3xl text-white/20"></i>
                            </div>

                            <div class="flex gap-5 items-center mb-6 relative z-10">
                                <div class="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-slate-800 overflow-hidden border-2 border-white/20 shadow-[0_0_20px_rgba(255,255,255,0.1)] flex-shrink-0">
                                    <img id="cardPhoto" src="" class="w-full h-full object-cover" alt="Profile">
                                </div>
                                <div class="overflow-hidden">
                                    <h4 id="cardName" class="font-bold text-xl sm:text-2xl truncate leading-tight text-white drop-shadow-md mb-1">Name</h4>
                                    <p id="cardCourse" class="text-sm text-brand-200 truncate font-semibold">Course</p>
                                    <div class="mt-3 inline-flex items-center gap-2 bg-black/40 px-3 py-1 rounded-lg border border-white/10 backdrop-blur-sm">
                                        <i class="fa-solid fa-id-badge text-brand-400 text-xs"></i>
                                        <p id="cardId" class="text-sm text-white font-mono tracking-widest font-bold">ID</p>
                                    </div>
                                </div>
                            </div>

                            <div class="flex justify-between items-end relative z-10 pt-5 border-t border-white/10">
                                <div>
                                    <div class="text-[10px] text-slate-300 uppercase tracking-widest font-bold mb-2">System Credentials</div>
                                    <div class="bg-black/50 rounded-lg px-3 py-1.5 text-sm font-mono text-emerald-400 inline-block border border-emerald-500/30 shadow-inner tracking-wide" id="cardCreds">Pass: ****</div>
                                    <div class="text-[10px] text-slate-300 mt-3 font-semibold uppercase tracking-wider">Expires: <span id="cardExpiry" class="text-brand-300 font-bold ml-1"></span></div>
                                </div>
                                <div class="bg-white p-2 rounded-xl shadow-xl transform rotate-2 hover:rotate-0 transition-transform">
                                    <div id="cardQR" class="w-14 h-14 flex items-center justify-center"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Activity Dashboard Column -->
                <div class="lg:col-span-8 flex flex-col gap-6">
                    <div class="glass-panel p-0 sm:p-0 rounded-3xl flex-grow flex flex-col overflow-hidden shadow-2xl">
                        <div class="p-6 pb-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-white/5 to-transparent relative">
                            <div class="flex items-center gap-4">
                                <div class="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                                    <i class="fa-solid fa-satellite-dish text-lg"></i>
                                </div>
                                <div>
                                    <h3 class="text-xl font-bold text-white tracking-tight">Activity Monitor</h3>
                                    <p class="text-xs font-medium text-slate-400 mt-0.5">Real-time session tracker</p>
                                </div>
                            </div>
                            <div class="hidden sm:flex px-4 py-2 bg-black/40 rounded-xl border border-white/5 items-center gap-3 shadow-inner">
                                <span class="relative flex h-3 w-3">
                                  <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                  <span class="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                                </span>
                                <span class="text-sm font-bold text-slate-200 tracking-wide">${sessions.filter(s => !s.endTime).length} Online</span>
                            </div>
                        </div>
                        
                        <div class="flex-grow overflow-auto relative bg-black/20 m-6 rounded-2xl border border-white/5 shadow-inner">
                            <table class="w-full text-left text-sm text-slate-300 whitespace-nowrap">
                                <thead class="text-xs text-slate-400 uppercase bg-black/50 sticky top-0 z-10 font-bold tracking-widest backdrop-blur-xl">
                                    <tr>
                                        <th class="py-5 px-6">Student</th>
                                        <th class="py-5 px-6">Login Time</th>
                                        <th class="py-5 px-6">Logout Time</th>
                                        <th class="py-5 px-6">Status</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-white/5">
                                    ${sessionRows || '<tr><td colspan="4" class="py-16 text-center text-slate-500 italic"><div class="flex flex-col items-center gap-3"><i class="fa-solid fa-ghost text-4xl opacity-20"></i><p>No activity recorded yet</p></div></td></tr>'}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function setupAdminHandlers() {
    let photoDataUrl = 'https://ui-avatars.com/api/?background=334155&color=fff&name=S'; 
    const photoInput = document.getElementById('regPhoto');
    if (photoInput) {
        photoInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (readerEvent) => {
                    photoDataUrl = readerEvent.target.result;
                }
                reader.readAsDataURL(file);
            }
        });
    }

    const form = document.getElementById('registerForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('regName').value.trim();
            const id = document.getElementById('regId').value.trim();
            const course = document.getElementById('regCourse').value.trim();
            
            const users = getUsers();
            if (users.some(u => u.id === id)) {
                showToast('ID already exists!', 'error');
                return;
            }

            const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
            let randomStr = '';
            for(let i=0; i<4; i++) randomStr += chars.charAt(Math.floor(Math.random() * chars.length));
            const generatedPassword = name.split(' ')[0].toLowerCase() + '-' + randomStr;

            const creationDate = new Date();
            const expiryDate = new Date(creationDate);
            expiryDate.setDate(expiryDate.getDate() + 365);
            
            const newUser = {
                role: 'student',
                id: id,
                name: name,
                course: course,
                password: generatedPassword,
                photo: photoDataUrl === 'https://ui-avatars.com/api/?background=334155&color=fff&name=S' 
                    ? `https://ui-avatars.com/api/?background=random&color=fff&name=${encodeURIComponent(name)}` 
                    : photoDataUrl,
                creationDate: creationDate.getTime(),
                expiryDate: expiryDate.getTime()
            };

            saveUser(newUser);
            showToast('Identity Generated Successfully', 'success');
            
            document.getElementById('cardName').textContent = name;
            document.getElementById('cardId').textContent = id;
            document.getElementById('cardCourse').textContent = course;
            document.getElementById('cardPhoto').src = newUser.photo;
            document.getElementById('cardCreds').textContent = `Pass: ${generatedPassword}`;
            document.getElementById('cardExpiry').textContent = expiryDate.toLocaleDateString([], {year: 'numeric', month: 'short', day: 'numeric'});
            
            const qrContainer = document.getElementById('cardQR');
            qrContainer.innerHTML = ''; 
            if (typeof QRCode !== 'undefined') {
                new QRCode(qrContainer, {
                    text: JSON.stringify({id: id, v: expiryDate.getTime()}),
                    width: 56,
                    height: 56,
                    colorDark : "#0f172a",
                    colorLight : "#ffffff",
                    correctLevel : QRCode.CorrectLevel.L
                });
            } else {
                qrContainer.innerHTML = '<i class="fa-solid fa-qrcode text-3xl text-slate-800"></i>';
            }

            const cardContainer = document.getElementById('idCardPreviewContainer');
            cardContainer.classList.remove('hidden');
            
            form.reset();
            photoDataUrl = 'https://ui-avatars.com/api/?background=334155&color=fff&name=S';
        });
    }
}


/**
 * Student Module & Session Management
 */
function getStudentDashboardHTML() {
    const user = state.currentUser;
    if (!user) return '';

    return `
        <div class="w-full flex flex-col gap-8 animate-fade-in relative z-10 sm:max-w-4xl mx-auto items-center justify-center min-h-[80vh]">
            
            <!-- Header/Status -->
            <div class="glass-card w-full rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-center gap-6 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] border border-white/10 relative overflow-hidden">
                <div class="absolute -right-20 -top-20 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
                
                <div class="flex items-center gap-5 relative z-10">
                    <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30">
                        <i class="fa-solid fa-user-graduate text-2xl"></i>
                    </div>
                    <div>
                        <h2 class="text-2xl font-bold text-white tracking-tight">Student Portal</h2>
                        <div class="flex items-center gap-2 mt-1">
                            <span class="relative flex h-2.5 w-2.5">
                                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                            </span>
                            <span class="text-sm font-semibold text-emerald-400 tracking-wide uppercase">Active Session securely verified</span>
                        </div>
                    </div>
                </div>

                <div class="flex items-center gap-6 relative z-10">
                    <div class="text-right hidden sm:block">
                        <div class="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Session Duration</div>
                        <div id="sessionTimer" class="font-mono text-xl font-bold text-white tracking-wider pulse-glow">00:00:00</div>
                    </div>
                    <div class="h-12 w-px bg-white/10 hidden sm:block"></div>
                    <button onclick="performLogout()" class="px-5 py-3 rounded-xl text-sm font-bold bg-white/5 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 text-slate-200 border border-white/10 transition-all flex items-center gap-2 shadow-lg group">
                        <i class="fa-solid fa-right-from-bracket group-hover:-translate-x-1 transition-transform"></i> End Session
                    </button>
                </div>
            </div>

            <!-- ID Card Display -->
            <div class="id-card-container transform hover:scale-105 transition-transform duration-500 w-full max-w-[480px]">
                <div class="id-card rounded-[2rem] p-8 text-white shadow-[0_30px_60px_rgba(0,0,0,0.6)]">
                    <div class="hologram-overlay rounded-[2rem]"></div>
                    
                    <div class="flex justify-between items-start mb-8 relative z-10 border-b border-white/10 pb-4">
                        <div class="flex items-center gap-4">
                            <div class="bg-white/10 p-2.5 rounded-xl backdrop-blur-md shadow-inner">
                                <i class="fa-solid fa-shield-halved text-brand-300 text-2xl"></i>
                            </div>
                            <div>
                                <div class="text-xs uppercase font-bold tracking-[0.25em] text-brand-200 leading-tight">Smart Sentinel</div>
                                <div class="text-sm font-semibold text-white uppercase tracking-widest opacity-90 mt-0.5">Digital Identity</div>
                            </div>
                        </div>
                        <i class="fa-brands fa-nfc-symbol text-4xl text-white/20"></i>
                    </div>

                    <div class="flex gap-6 items-center mb-8 relative z-10">
                        <div class="w-28 h-28 rounded-2xl bg-slate-800 overflow-hidden border-2 border-white/30 shadow-[0_0_25px_rgba(255,255,255,0.15)] flex-shrink-0">
                            <img src="${user.photo}" class="w-full h-full object-cover">
                        </div>
                        <div class="overflow-hidden">
                            <h4 class="font-bold text-3xl truncate leading-tight text-white drop-shadow-lg mb-2">${user.name}</h4>
                            <p class="text-base text-brand-200 truncate font-semibold mb-3">${user.course}</p>
                            <div class="inline-flex items-center gap-2 bg-black/40 px-4 py-1.5 rounded-xl border border-white/10 backdrop-blur-sm">
                                <i class="fa-solid fa-id-badge text-brand-400"></i>
                                <p class="text-base text-white font-mono tracking-widest font-bold">${user.id}</p>
                            </div>
                        </div>
                    </div>

                    <div class="flex justify-between items-end relative z-10 pt-6 border-t border-white/10">
                        <div>
                            <div class="text-[11px] text-slate-300 font-bold uppercase tracking-widest opacity-80 mb-2">Validity</div>
                            <div class="text-sm font-semibold ${user.expiryDate > Date.now() ? 'text-emerald-400' : 'text-red-400'} uppercase tracking-wider">
                                Exp: ${new Date(user.expiryDate).toLocaleDateString([], {year: 'numeric', month: 'long', day: 'numeric'})}
                            </div>
                        </div>
                        <div class="bg-white p-2.5 rounded-2xl shadow-xl">
                            <div id="studentCardQR" class="w-16 h-16 flex items-center justify-center"></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="sm:hidden w-full text-center mt-4">
                <div class="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Session Duration</div>
                <div id="sessionTimerMobile" class="font-mono text-2xl font-bold text-white tracking-wider pulse-glow">00:00:00</div>
            </div>

        </div>

        <!-- Inactivity Warning Modal Overlay -->
        <div id="inactivityModal" class="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 hidden items-center justify-center opacity-0 transition-opacity duration-300">
            <div class="glass-card max-w-sm w-full p-8 rounded-3xl mx-4 text-center transform scale-95 transition-transform duration-300 shadow-2xl border border-amber-500/20">
                <div class="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <i class="fa-solid fa-triangle-exclamation text-amber-500 text-4xl animate-pulse"></i>
                </div>
                <h3 class="text-2xl font-bold text-white mb-2">Are you still there?</h3>
                <p class="text-slate-400 mb-6 font-medium">Your session will be securely terminated in <span id="inactiveCountdown" class="text-white font-bold text-lg">30</span> seconds due to inactivity.</p>
                <button id="btnKeepActive" class="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold rounded-xl shadow-lg transition-colors">
                    Yes, keep me logged in
                </button>
            </div>
        </div>
    `;
}

function setupStudentHandlers() {
    const user = state.currentUser;
    if (!user) return;

    setTimeout(() => {
        const qrContainer = document.getElementById('studentCardQR');
        if (qrContainer && typeof QRCode !== 'undefined') {
            qrContainer.innerHTML = '';
            new QRCode(qrContainer, {
                text: JSON.stringify({id: user.id, v: user.expiryDate}),
                width: 64,
                height: 64,
                colorDark : "#0f172a",
                colorLight : "#ffffff",
                correctLevel : QRCode.CorrectLevel.L
            });
        }
    }, 100);

    // Initialize Global Session Manager if not already
    if (window.userSessionManager) {
        window.userSessionManager.endSession();
    }
    window.userSessionManager = new SessionManager(user.id);
    window.userSessionManager.startSession();
}

/**
 * Session Manager Class
 * Handles presence detection, timers, and automatic logouts
 */
class SessionManager {
    constructor(userId) {
        this.userId = userId;
        this.sessionId = 'ses_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        this.startTime = Date.now();
        
        this.idleTimeoutMinutes = 2;
        this.warningSeconds = 30;
        
        this.idleTimer = null;
        this.warningInterval = null;
        this.uiTimerInterval = null;
        
        this.lastActivity = Date.now();
        this.isWarning = false;
        
        this.activityEvents = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
        this.handleActivity = this.resetIdleTimer.bind(this);
    }

    startSession() {
        const sessionData = {
            id: this.sessionId,
            userId: this.userId,
            startTime: this.startTime,
            endTime: null
        };
        saveSession(sessionData);

        this.startUITimer();
        this.bindEvents();
        this.resetIdleTimer();
    }

    bindEvents() {
        this.activityEvents.forEach(evt => document.addEventListener(evt, this.handleActivity));
        
        // Modal button
        const btn = document.getElementById('btnKeepActive');
        if (btn) btn.addEventListener('click', () => {
            this.dismissWarning();
            this.resetIdleTimer();
        });
    }

    unbindEvents() {
        this.activityEvents.forEach(evt => document.removeEventListener(evt, this.handleActivity));
    }

    resetIdleTimer(e) {
        // If warning is showing, don't reset automatically on mouse move, force clicking the button.
        // Wait, requirement: "presence detection... If user stops interacting... If no response is received following the warning..." 
        // We will only reset implicitly IF warning is NOT showing.
        if (this.isWarning && e && e.type !== 'click') return; 

        this.lastActivity = Date.now();
        clearTimeout(this.idleTimer);
        
        // Setup timeout to trigger warning (2 mins)
        this.idleTimer = setTimeout(() => this.showWarning(), this.idleTimeoutMinutes * 60 * 1000);
    }

    showWarning() {
        this.isWarning = true;
        let countdown = this.warningSeconds;
        
        const modal = document.getElementById('inactivityModal');
        const countSpan = document.getElementById('inactiveCountdown');
        
        if (modal) {
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            // small delay to allow display flex to apply before opacity transition
            setTimeout(() => {
                modal.classList.remove('opacity-0');
                modal.children[0].classList.remove('scale-95');
                modal.children[0].classList.add('scale-100');
            }, 50);
        }

        if (countSpan) countSpan.textContent = countdown;

        this.warningInterval = setInterval(() => {
            countdown--;
            if (countSpan) countSpan.textContent = countdown;
            
            if (countdown <= 0) {
                this.forceLogout();
            }
        }, 1000);
    }

    dismissWarning() {
        this.isWarning = false;
        clearInterval(this.warningInterval);
        
        const modal = document.getElementById('inactivityModal');
        if (modal) {
            modal.classList.add('opacity-0');
            modal.children[0].classList.remove('scale-100');
            modal.children[0].classList.add('scale-95');
            setTimeout(() => {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
            }, 300);
        }
    }

    startUITimer() {
        this.uiTimerInterval = setInterval(() => {
            const now = Date.now();
            const diff = now - this.startTime; // in ms
            
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const secs = Math.floor((diff % (1000 * 60)) / 1000);
            
            const timeStr = [
                hours.toString().padStart(2, '0'),
                mins.toString().padStart(2, '0'),
                secs.toString().padStart(2, '0')
            ].join(':');

            const timerEl = document.getElementById('sessionTimer');
            const timerElMobile = document.getElementById('sessionTimerMobile');
            
            if (timerEl) timerEl.textContent = timeStr;
            if (timerElMobile) timerElMobile.textContent = timeStr;

        }, 1000);
    }

    endSession() {
        this.unbindEvents();
        clearTimeout(this.idleTimer);
        clearInterval(this.warningInterval);
        clearInterval(this.uiTimerInterval);
        this.dismissWarning();

        updateSession(this.sessionId, { endTime: Date.now() });
    }

    forceLogout() {
        this.endSession();
        
        // Log out user
        sessionStorage.removeItem('activeUserId');
        state.currentUser = null;
        state.currentView = 'login';
        renderView();
        
        // Need a slight delay to ensure UI updates before toast
        setTimeout(() => {
            showToast('Session timed out due to inactivity', 'warning');
        }, 300);
    }
}

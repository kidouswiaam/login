// Dashboard JavaScript

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }

    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'index.html';
        return;
    }

    // Set body class for dashboard styling
    document.body.classList.add('dashboard');

    // Set user info
    document.getElementById('welcomeName').textContent = user.name;
    document.getElementById('userName').textContent = user.name;
    document.getElementById('userRole').textContent = user.role;

    // Initialize avatar
    const avatar = document.getElementById('userAvatar');
    if (user.avatar) {
        avatar.innerHTML = `<img src="${user.avatar}" alt="${user.name}">`;
    } else {
        avatar.innerHTML = user.name.charAt(0).toUpperCase();
    }

    // Apply saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.body.classList.add('dark-bg');
        updateThemeIcon(true);
    }

    // Initialize role-based features
    initRoleBasedFeatures(user.role);

    // Initialize stats
    initStats();

    // Initialize charts
    initCharts();

    // Initialize navigation
    initNavigation();

    // Initialize notifications
    initNotifications();

    // Initialize activity log
    initActivityLog();

    // Hide loading
    hideLoading();
});

// Role-based features
function initRoleBasedFeatures(role) {
    const analyticsNav = document.getElementById('analyticsNav');
    const usersNav = document.getElementById('usersNav');
    const activityNav = document.getElementById('activityNav');
    const quickActions = document.getElementById('quickActions');

    if (role === 'admin') {
        // Admin has full access
        analyticsNav.style.display = 'flex';
        usersNav.style.display = 'flex';
        activityNav.style.display = 'flex';
    } else if (role === 'manager') {
        // Manager has analytics but limited user management
        analyticsNav.style.display = 'flex';
        usersNav.style.display = 'flex';
        activityNav.style.display = 'flex';
    } else {
        // Regular user - limited access
        analyticsNav.style.display = 'none';
        usersNav.style.display = 'none';
        activityNav.style.display = 'flex';
    }

    // Populate users table if admin/manager
    if (role === 'admin' || role === 'manager') {
        populateUsersTable();
    }
}

// Initialize statistics
function initStats() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    // Simulate some data
    const totalUsers = users.length || 156;
    const totalOrders = 1247;
    const totalRevenue = '$45,678';
    const conversionRate = '3.2%';

    document.getElementById('totalUsers').textContent = totalUsers;
    document.getElementById('totalOrders').textContent = totalOrders.toLocaleString();
    document.getElementById('totalRevenue').textContent = totalRevenue;
    document.getElementById('conversionRate').textContent = conversionRate;
}

// Initialize charts
function initCharts() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#aaa' : '#666';
    const gridColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';

    // Revenue Chart
    const revenueCtx = document.getElementById('revenueChart');
    if (revenueCtx) {
        new Chart(revenueCtx.getContext('2d'), {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
                datasets: [{
                    label: 'Revenue',
                    data: [12000, 19000, 15000, 25000, 22000, 30000, 35000],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#667eea',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { color: gridColor }, ticks: { color: textColor } },
                    y: { 
                        grid: { color: gridColor }, 
                        ticks: { color: textColor, callback: value => '$' + value.toLocaleString() } 
                    }
                }
            }
        });
    }

    // User Growth Chart
    const userCtx = document.getElementById('userChart');
    if (userCtx) {
        new Chart(userCtx.getContext('2d'), {
            type: 'bar',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
                datasets: [{
                    label: 'New Users',
                    data: [65, 78, 90, 115, 145, 160, 180],
                    backgroundColor: 'rgba(102, 126, 234, 0.8)',
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false }, ticks: { color: textColor } },
                    y: { grid: { color: gridColor }, ticks: { color: textColor } }
                }
            }
        });
    }

    // Traffic Sources Chart (Doughnut)
    const trafficCtx = document.getElementById('trafficChart');
    if (trafficCtx) {
        new Chart(trafficCtx.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: ['Direct', 'Organic', 'Social', 'Referral'],
                datasets: [{
                    data: [45, 30, 15, 10],
                    backgroundColor: ['#667eea', '#2ecc71', '#f39c12', '#e74c3c'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { position: 'bottom', labels: { color: textColor } } }
            }
        });
    }

    // Sales Distribution Chart (Pie)
    const salesCtx = document.getElementById('salesChart');
    if (salesCtx) {
        new Chart(salesCtx.getContext('2d'), {
            type: 'pie',
            data: {
                labels: ['Product A', 'Product B', 'Product C', 'Product D'],
                datasets: [{
                    data: [35, 25, 20, 20],
                    backgroundColor: ['#667eea', '#764ba2', '#2ecc71', '#f39c12'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { position: 'bottom', labels: { color: textColor } } }
            }
        });
    }
}

// Navigation
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-page]');
    const pages = document.querySelectorAll('.page');

    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            const pageName = this.getAttribute('data-page');
            
            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');

            // Show selected page
            pages.forEach(page => {
                page.style.display = 'none';
            });

            const selectedPage = document.getElementById(pageName + 'Page');
            if (selectedPage) {
                selectedPage.style.display = 'block';
            }
        });
    });

    // Activity log filters
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            filterActivityLog(this.getAttribute('data-filter'));
        });
    });
}

// Notifications
function initNotifications() {
    const user = getCurrentUser();
    const notifications = JSON.parse(localStorage.getItem('notifications_' + user.id)) || getDefaultNotifications();
    
    updateNotificationBadge(notifications.length);
    renderNotifications(notifications);
}

function getDefaultNotifications() {
    return [
        { id: 1, title: 'Welcome!', message: 'Welcome to your dashboard', read: false, time: new Date().toISOString() },
        { id: 2, title: 'Profile Updated', message: 'Your profile has been updated successfully', read: false, time: new Date().toISOString() }
    ];
}

function updateNotificationBadge(count) {
    const badge = document.getElementById('notificationBadge');
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
}

function renderNotifications(notifications) {
    const list = document.getElementById('notificationsList');
    list.innerHTML = notifications.map(n => `
        <div class="notification-item ${n.read ? '' : 'unread'}" onclick="markNotificationRead(${n.id})">
            <div class="notification-icon">
                <i class="fas fa-bell"></i>
            </div>
            <div class="notification-content">
                <span class="notification-title">${n.title}</span>
                <span class="notification-message">${n.message}</span>
                <span class="notification-time">${formatTimeAgo(n.time)}</span>
            </div>
        </div>
    `).join('');
}

function toggleNotifications() {
    const panel = document.getElementById('notificationsPanel');
    panel.classList.toggle('show');
}

function markNotificationRead(id) {
    const user = getCurrentUser();
    let notifications = JSON.parse(localStorage.getItem('notifications_' + user.id)) || [];
    notifications = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    localStorage.setItem('notifications_' + user.id, JSON.stringify(notifications));
    initNotifications();
}

function markAllRead() {
    const user = getCurrentUser();
    let notifications = JSON.parse(localStorage.getItem('notifications_' + user.id)) || [];
    notifications = notifications.map(n => ({ ...n, read: true }));
    localStorage.setItem('notifications_' + user.id, JSON.stringify(notifications));
    initNotifications();
    showToast('All notifications marked as read', 'success');
}

// Activity Log
function initActivityLog() {
    const user = getCurrentUser();
    const activities = JSON.parse(localStorage.getItem('activities')) || [];
    const userActivities = activities.filter(a => a.userId === user.id);
    renderActivityLog(userActivities);
}

function renderActivityLog(activities) {
    const list = document.getElementById('activityLogList');
    
    if (activities.length === 0) {
        list.innerHTML = '<li class="no-activity">No activity yet</li>';
        return;
    }
    
    list.innerHTML = activities.map(a => `
        <li class="activity-item">
            <div class="activity-icon ${getActivityIconColor(a.action)}">
                <i class="fas ${getActivityIcon(a.action)}"></i>
            </div>
            <div class="activity-details">
                <span class="activity-action">${a.action}</span>
                <span class="activity-description">${a.description}</span>
                <span class="activity-time">${formatTimeAgo(a.timestamp)}</span>
            </div>
        </li>
    `).join('');
}

function getActivityIcon(action) {
    const icons = {
        'login': 'fa-sign-in-alt',
        'signup': 'fa-user-plus',
        'settings': 'fa-cog',
        'update': 'fa-edit',
        'delete': 'fa-trash',
        'logout': 'fa-sign-out-alt'
    };
    return icons[action] || 'fa-circle';
}

function getActivityIconColor(action) {
    const colors = {
        'login': 'blue',
        'signup': 'green',
        'settings': 'purple',
        'update': 'orange',
        'delete': 'red',
        'logout': 'gray'
    };
    return colors[action] || 'blue';
}

function filterActivityLog(filter) {
    const user = getCurrentUser();
    let activities = JSON.parse(localStorage.getItem('activities')) || [];
    activities = activities.filter(a => a.userId === user.id);
    
    if (filter !== 'all') {
        activities = activities.filter(a => a.action.toLowerCase().includes(filter));
    }
    
    renderActivityLog(activities);
}

// Format time ago
function formatTimeAgo(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now - time;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
    return time.toLocaleDateString();
}

// Populate users table
function populateUsersTable() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const tbody = document.getElementById('usersTableBody');

    // Add demo users if no users exist
    let displayUsers = users;
    if (users.length === 0) {
        displayUsers = [
            { id: 1, name: 'John Doe', email: 'john@example.com', role: 'admin', avatar: null, createdAt: '2024-01-15' },
            { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'manager', avatar: null, createdAt: '2024-02-20' },
            { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'user', avatar: null, createdAt: '2024-03-10' },
            { id: 4, name: 'Alice Brown', email: 'alice@example.com', role: 'user', avatar: null, createdAt: '2024-04-05' },
            { id: 5, name: 'Charlie Wilson', email: 'charlie@example.com', role: 'user', avatar: null, createdAt: '2024-05-18' }
        ];
    }

    tbody.innerHTML = displayUsers.map(user => `
        <tr>
            <td>
                <div class="table-avatar">
                    ${user.avatar ? `<img src="${user.avatar}" alt="${user.name}">` : user.name.charAt(0).toUpperCase()}
                </div>
            </td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td><span class="role-badge ${user.role}">${user.role}</span></td>
            <td>${formatDate(user.createdAt)}</td>
            <td>
                <div class="action-btns">
                    <button class="edit-btn" onclick="editUser(${user.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="delete-btn" onclick="deleteUser(${user.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Edit user
function editUser(userId) {
    showToast('Edit user feature coming soon!', 'info');
}

// Delete user
function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user?')) {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const filteredUsers = users.filter(u => u.id !== userId);
        localStorage.setItem('users', JSON.stringify(filteredUsers));
        
        populateUsersTable();
        showToast('User deleted successfully!', 'success');
    }
}

// Toggle sidebar
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('show');
    
    // On mobile, also toggle body scroll
    if (window.innerWidth <= 1024) {
        document.body.style.overflow = sidebar.classList.contains('show') ? 'hidden' : '';
    }
}

// Theme toggle (reusing from script.js but updating for dashboard)
function toggleTheme() {
    const html = document.documentElement;
    const isDark = html.getAttribute('data-theme') === 'dark';
    
    if (isDark) {
        html.removeAttribute('data-theme');
        document.body.classList.remove('dark-bg');
        localStorage.setItem('theme', 'light');
        updateThemeIcon(false);
    } else {
        html.setAttribute('data-theme', 'dark');
        document.body.classList.add('dark-bg');
        localStorage.setItem('theme', 'dark');
        updateThemeIcon(true);
    }

    // Reinitialize charts with new theme colors
    setTimeout(() => {
        initCharts();
    }, 100);
}

function updateThemeIcon(isDark) {
    const themeBtns = document.querySelectorAll('.theme-toggle i');
    themeBtns.forEach(icon => {
        if (isDark) {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        } else {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        }
    });
}

// Loading functions
function showLoading() {
    document.getElementById('loadingOverlay').classList.add('show');
}

function hideLoading() {
    document.getElementById('loadingOverlay').classList.remove('show');
}

// Toast notifications
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'error' ? 'fa-exclamation-circle' : 
                 'fa-info-circle';
    
    toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
        <span class="close-btn" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </span>
    `;
    
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.4s ease forwards';
        setTimeout(() => toast.remove(), 400);
    }, 5000);
}

// Logout
function logout() {
    const user = getCurrentUser();
    if (user) {
        logActivity(user.id, 'logout', 'User logged out');
    }
    
    showLoading();
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('currentUser');
    
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 500);
}

// Check authentication
function isAuthenticated() {
    return localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
}

function getCurrentUser() {
    const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

// Log activity
function logActivity(userId, action, description) {
    const activities = JSON.parse(localStorage.getItem('activities')) || [];
    activities.unshift({
        id: Date.now(),
        userId: userId,
        action: action,
        description: description,
        timestamp: new Date().toISOString()
    });
    // Keep only last 100 activities
    localStorage.setItem('activities', JSON.stringify(activities.slice(0, 100)));
}

// Settings Page JavaScript

// Initialize settings page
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

    // Load user data into form
    loadUserData(user);

    // Set user info in sidebar
    document.getElementById('userName').textContent = user.name;
    document.getElementById('userRole').textContent = user.role;
    
    // Update avatar in sidebar
    const sidebarAvatar = document.getElementById('userAvatar');
    if (user.avatar) {
        sidebarAvatar.innerHTML = `<img src="${user.avatar}" alt="${user.name}">`;
    } else {
        sidebarAvatar.innerHTML = user.name.charAt(0).toUpperCase();
    }

    // Apply saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.body.classList.add('dark-bg');
        updateThemeIcon(true);
    }

    // Initialize form handlers
    initFormHandlers();

    // Hide loading
    hideLoading();
});

// Load user data into form
function loadUserData(user) {
    document.getElementById('settingsName').value = user.name || '';
    document.getElementById('settingsEmail').value = user.email || '';
    document.getElementById('settingsRole').value = user.role || '';
    document.getElementById('settingsPhone').value = user.phone || '';
    document.getElementById('settingsBio').value = user.bio || '';

    // Update avatar display
    updateAvatarDisplay(user.avatar, user.name);

    // Load preferences from localStorage
    const preferences = JSON.parse(localStorage.getItem('preferences')) || {};
    document.getElementById('emailNotifications').checked = preferences.emailNotifications !== false;
    document.getElementById('pushNotifications').checked = preferences.pushNotifications || false;
    document.getElementById('twoFactor').checked = preferences.twoFactor || false;
    document.getElementById('newsletter').checked = preferences.newsletter !== false;
    document.getElementById('activityEmails').checked = preferences.activityEmails !== false;
}

// Update avatar display
function updateAvatarDisplay(avatar, name) {
    const currentAvatar = document.getElementById('currentAvatar');
    if (avatar) {
        currentAvatar.innerHTML = `<img src="${avatar}" alt="${name}">`;
        currentAvatar.style.background = 'none';
    } else {
        currentAvatar.innerHTML = name ? name.charAt(0).toUpperCase() : '<i class="fas fa-user"></i>';
        currentAvatar.style.background = 'var(--bg-gradient)';
    }
}

// Handle avatar upload
function handleAvatarUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Check file type
    if (!file.type.startsWith('image/')) {
        showToast('Please select an image file', 'error');
        return;
    }

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
        showToast('Image size must be less than 2MB', 'error');
        return;
    }

    // Read file as data URL
    const reader = new FileReader();
    reader.onload = function(e) {
        const avatarData = e.target.result;
        
        // Save avatar to user
        const user = getCurrentUser();
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const userIndex = users.findIndex(u => u.email === user.email);
        
        if (userIndex !== -1) {
            users[userIndex].avatar = avatarData;
            localStorage.setItem('users', JSON.stringify(users));
            
            // Update current user session
            const updatedUser = { ...user, avatar: avatarData };
            if (localStorage.getItem('currentUser')) {
                localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            } else {
                sessionStorage.setItem('currentUser', JSON.stringify(updatedUser));
            }
            
            // Update display
            updateAvatarDisplay(avatarData, user.name);
            
            // Update sidebar avatar
            const sidebarAvatar = document.getElementById('userAvatar');
            sidebarAvatar.innerHTML = `<img src="${avatarData}" alt="${user.name}">`;
            
            showToast('Profile photo updated!', 'success');
        }
    };
    reader.readAsDataURL(file);
}

// Set preset avatar
function setPresetAvatar(presetNumber) {
    const presets = [
        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
        'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)'
    ];
    
    const presetColors = ['#667eea', '#f5576c', '#00f2fe', '#38f9d7', '#fee140', '#fed6e3'];
    const presetColor = presetColors[presetNumber - 1];
    
    // Create SVG avatar
    const svgAvatar = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cdefs%3E%3ClinearGradient id='grad' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:${presetColor};stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:${presetColor}ee;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Ccircle cx='50' cy='50' r='50' fill='url(%23grad)'/%3E%3Ctext x='50' y='60' font-family='Arial' font-size='40' fill='white' text-anchor='middle'%3E${String.fromCharCode(64 + presetNumber)}%3C/text%3E%3C/svg%3E`;
    
    const user = getCurrentUser();
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.email === user.email);
    
    if (userIndex !== -1) {
        users[userIndex].avatar = svgAvatar;
        localStorage.setItem('users', JSON.stringify(users));
        
        // Update current user session
        const updatedUser = { ...user, avatar: svgAvatar };
        if (localStorage.getItem('currentUser')) {
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        } else {
            sessionStorage.setItem('currentUser', JSON.stringify(updatedUser));
        }
        
        // Update display
        updateAvatarDisplay(svgAvatar, user.name);
        
        // Update sidebar avatar
        const sidebarAvatar = document.getElementById('userAvatar');
        sidebarAvatar.innerHTML = `<img src="${svgAvatar}" alt="${user.name}">`;
        
        showToast('Profile photo updated!', 'success');
    }
}

// Remove avatar
function removeAvatar() {
    const user = getCurrentUser();
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.email === user.email);
    
    if (userIndex !== -1) {
        users[userIndex].avatar = null;
        localStorage.setItem('users', JSON.stringify(users));
        
        // Update current user session
        const updatedUser = { ...user, avatar: null };
        if (localStorage.getItem('currentUser')) {
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        } else {
            sessionStorage.setItem('currentUser', JSON.stringify(updatedUser));
        }
        
        // Update display
        updateAvatarDisplay(null, user.name);
        
        // Update sidebar avatar
        const sidebarAvatar = document.getElementById('userAvatar');
        sidebarAvatar.innerHTML = user.name.charAt(0).toUpperCase();
        
        showToast('Profile photo removed', 'success');
    }
}

// Initialize form handlers
function initFormHandlers() {
    // Profile form
    document.getElementById('profileForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('settingsName').value.trim();
        const email = document.getElementById('settingsEmail').value.trim();
        const phone = document.getElementById('settingsPhone').value.trim();
        const bio = document.getElementById('settingsBio').value.trim();
        
        if (!name || !email) {
            showToast('Name and email are required', 'error');
            return;
        }

        if (!validateEmail(email)) {
            showToast('Please enter a valid email address', 'error');
            return;
        }

        // Show loading
        const submitBtn = this.querySelector('.save-btn');
        submitBtn.classList.add('loading');

        // Simulate API call
        setTimeout(() => {
            // Update user in localStorage
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const user = getCurrentUser();
            const userIndex = users.findIndex(u => u.email === user.email);
            
            if (userIndex !== -1) {
                users[userIndex].name = name;
                users[userIndex].email = email;
                users[userIndex].phone = phone;
                users[userIndex].bio = bio;
                localStorage.setItem('users', JSON.stringify(users));
                
                // Update current user session
                const updatedUser = { ...user, name, email, phone, bio };
                if (localStorage.getItem('currentUser')) {
                    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
                } else {
                    sessionStorage.setItem('currentUser', JSON.stringify(updatedUser));
                }
                
                // Log activity
                logActivity(user.id, 'settings', 'Profile updated');
            }

            showToast('Profile updated successfully!', 'success');
            submitBtn.classList.remove('loading');
            
            // Update UI
            document.getElementById('userName').textContent = name;
            document.getElementById('userAvatar').innerHTML = name.charAt(0).toUpperCase();
        }, 1000);
    });

    // Password form
    document.getElementById('passwordForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        // Clear previous errors
        clearErrors();

        let isValid = true;

        if (!currentPassword) {
            showError('currentPassword', 'Current password is required');
            isValid = false;
        }

        if (!newPassword) {
            showError('newPassword', 'New password is required');
            isValid = false;
        } else if (!validatePassword(newPassword)) {
            showError('newPassword', 'Password must be at least 8 characters with 1 uppercase, 1 lowercase, and 1 number');
            isValid = false;
        }

        if (!confirmPassword) {
            showError('confirmPassword', 'Please confirm your password');
            isValid = false;
        } else if (newPassword !== confirmPassword) {
            showError('confirmPassword', 'Passwords do not match');
            isValid = false;
        }

        if (!isValid) return;

        // Show loading
        const submitBtn = this.querySelector('.save-btn');
        submitBtn.classList.add('loading');

        // Verify current password and update
        setTimeout(() => {
            const user = getCurrentUser();
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const userIndex = users.findIndex(u => u.email === user.email);

            if (userIndex !== -1 && users[userIndex].password === currentPassword) {
                users[userIndex].password = newPassword;
                localStorage.setItem('users', JSON.stringify(users));
                
                showToast('Password updated successfully!', 'success');
                document.getElementById('passwordForm').reset();
                
                // Log activity
                logActivity(user.id, 'settings', 'Password changed');
            } else {
                showError('currentPassword', 'Current password is incorrect');
                showToast('Current password is incorrect', 'error');
            }

            submitBtn.classList.remove('loading');
        }, 1000);
    });

    // Preference toggles
    const preferenceSwitches = document.querySelectorAll('.switch input');
    preferenceSwitches.forEach(switchEl => {
        switchEl.addEventListener('change', function() {
            const preferences = {
                emailNotifications: document.getElementById('emailNotifications').checked,
                pushNotifications: document.getElementById('pushNotifications').checked,
                twoFactor: document.getElementById('twoFactor').checked,
                newsletter: document.getElementById('newsletter').checked,
                activityEmails: document.getElementById('activityEmails').checked
            };
            
            localStorage.setItem('preferences', JSON.stringify(preferences));
            showToast('Preferences saved!', 'success');
        });
    });
}

// Show error
function showError(inputId, message) {
    const input = document.getElementById(inputId);
    let errorSpan = input.parentElement.querySelector('.error-message');
    
    if (!errorSpan) {
        errorSpan = document.createElement('span');
        errorSpan.className = 'error-message';
        input.parentElement.appendChild(errorSpan);
    }
    
    errorSpan.textContent = message;
    input.classList.add('error');
}

// Clear errors
function clearErrors() {
    const errorMessages = document.querySelectorAll('.error-message');
    const errorInputs = document.querySelectorAll('input.error');

    errorMessages.forEach(msg => msg.textContent = '');
    errorInputs.forEach(input => input.classList.remove('error'));
}

// Validate email
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Validate password
function validatePassword(password) {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return passwordRegex.test(password);
}

// Toggle password visibility
function togglePasswordVisibility(inputId) {
    const input = document.getElementById(inputId);
    const icon = input.nextElementSibling.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Delete account
function confirmDeleteAccount() {
    if (confirm('Are you absolutely sure you want to delete your account? This action cannot be undone.')) {
        if (confirm('All your data will be permanently deleted. Are you sure?')) {
            showLoading();
            
            setTimeout(() => {
                const user = getCurrentUser();
                const users = JSON.parse(localStorage.getItem('users')) || [];
                const filteredUsers = users.filter(u => u.email !== user.email);
                
                localStorage.setItem('users', JSON.stringify(filteredUsers));
                localStorage.removeItem('currentUser');
                localStorage.removeItem('preferences');
                sessionStorage.removeItem('currentUser');
                
                showToast('Account deleted successfully', 'success');
                
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            }, 1000);
        }
    }
}

// Toggle sidebar
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('show');
    
    if (window.innerWidth <= 1024) {
        document.body.style.overflow = sidebar.classList.contains('show') ? 'hidden' : '';
    }
}

// Theme toggle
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

// Authentication helpers
function isAuthenticated() {
    return localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
}

function getCurrentUser() {
    const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

// Log user activity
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

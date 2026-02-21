// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Check for saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.body.classList.add('dark-bg');
        updateThemeIcon(true);
    }

    // Check for reset token in URL
    const urlParams = new URLSearchParams(window.location.search);
    const resetToken = urlParams.get('reset_token');
    if (resetToken) {
        showForm('reset');
    }

    // Hide loading overlay
    hideLoading();
});

// Toggle between Login, Signup, Forgot Password, and Reset forms
function showForm(formType) {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const forgotForm = document.getElementById('forgotForm');
    const resetForm = document.getElementById('resetForm');
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');

    // Hide all forms first
    loginForm.classList.remove('active');
    signupForm.classList.remove('active');
    forgotForm.classList.remove('active');
    resetForm.classList.remove('active');
    loginBtn.classList.remove('active');
    signupBtn.classList.remove('active');

    // Show selected form
    switch(formType) {
        case 'login':
            loginForm.classList.add('active');
            loginBtn.classList.add('active');
            break;
        case 'signup':
            signupForm.classList.add('active');
            signupBtn.classList.add('active');
            // Reset signup steps
            document.getElementById('signupStep1').style.display = 'block';
            document.getElementById('signupStep2').style.display = 'none';
            break;
        case 'forgot':
            forgotForm.classList.add('active');
            break;
        case 'reset':
            resetForm.classList.add('active');
            break;
    }

    // Clear any existing error messages
    clearAllErrors();
}

// Theme Toggle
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
    const themeBtn = document.querySelector('.theme-toggle i');
    if (isDark) {
        themeBtn.classList.remove('fa-moon');
        themeBtn.classList.add('fa-sun');
    } else {
        themeBtn.classList.remove('fa-sun');
        themeBtn.classList.add('fa-moon');
    }
}

// Loading Functions
function showLoading() {
    document.getElementById('loadingOverlay').classList.add('show');
}

function hideLoading() {
    document.getElementById('loadingOverlay').classList.remove('show');
}

// Toast Notifications
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'error' ? 'fa-exclamation-circle' : 
                 type === 'warning' ? 'fa-exclamation-triangle' :
                 'fa-info-circle';
    
    toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
        <span class="close-btn" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </span>
    `;
    
    container.appendChild(toast);

    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.4s ease forwards';
        setTimeout(() => toast.remove(), 400);
    }, 5000);
}

// Toggle Password Visibility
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

// OTP Input Handling
function handleOtpInput(current, nextId) {
    const value = current.value;
    
    // Only allow numbers
    if (!/^\d*$/.test(value)) {
        current.value = '';
        return;
    }
    
    // Add filled class
    if (value) {
        current.classList.add('filled');
    } else {
        current.classList.remove('filled');
    }
    
    // Move to next input
    if (nextId && value) {
        document.getElementById(nextId).focus();
    }
    
    // Handle backspace
    if (!value && event && event.inputType === 'deleteContentBackward') {
        const inputs = document.querySelectorAll('.otp-input');
        const index = Array.from(inputs).indexOf(current);
        if (index > 0) {
            inputs[index - 1].focus();
        }
    }
}

// Generate OTP
function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Store OTP with expiration
function storeOTP(email, otp, purpose) {
    const otpData = {
        otp: otp,
        timestamp: Date.now(),
        expiresIn: 5 * 60 * 1000 // 5 minutes
    };
    localStorage.setItem('otp_' + purpose + '_' + email, JSON.stringify(otpData));
}

// Verify OTP
function verifyOTP(email, otp, purpose) {
    const storedData = localStorage.getItem('otp_' + purpose + '_' + email);
    if (!storedData) return false;
    
    const { otp: storedOtp, timestamp, expiresIn } = JSON.parse(storedData);
    
    // Check if expired
    if (Date.now() - timestamp > expiresIn) {
        localStorage.removeItem('otp_' + purpose + '_' + email);
        return false;
    }
    
    return storedOtp === otp;
}

// Clear OTP
function clearOTP(email, purpose) {
    localStorage.removeItem('otp_' + purpose + '_' + email);
}

// Resend OTP
function resendOtp(type) {
    let email;
    if (type === 'login') {
        email = document.getElementById('loginEmail').value.trim();
    } else if (type === 'signup') {
        email = document.getElementById('signupEmail').value.trim();
    } else if (type === 'forgot') {
        email = document.getElementById('forgotEmail').value.trim();
    }
    
    if (!email || !validateEmail(email)) {
        showToast('Please enter a valid email first', 'error');
        return;
    }
    
    // Generate new OTP
    const otp = generateOTP();
    storeOTP(email, otp, type);
    
    showToast(`New OTP sent to ${email}. OTP: ${otp}`, 'info');
    showToast('OTP sent successfully! Check console for demo OTP', 'success');
    console.log('Demo OTP for', type + ':', otp);
}

// Submit Signup Step 1
function submitSignupStep1() {
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const role = document.getElementById('signupRole').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
    
    let isValid = true;
    clearAllErrors();

    // Validate name
    if (!name) {
        showError('signupNameError', 'Name is required');
        isValid = false;
    } else if (name.length < 2) {
        showError('signupNameError', 'Name must be at least 2 characters');
        isValid = false;
    }

    // Validate email
    if (!email) {
        showError('signupEmailError', 'Email is required');
        isValid = false;
    } else if (!validateEmail(email)) {
        showError('signupEmailError', 'Please enter a valid email address');
        isValid = false;
    }

    // Validate password
    if (!password) {
        showError('signupPasswordError', 'Password is required');
        isValid = false;
    } else if (!validatePassword(password)) {
        showError('signupPasswordError', 'Password must be at least 8 characters with 1 uppercase, 1 lowercase, and 1 number');
        isValid = false;
    }

    // Validate confirm password
    if (!confirmPassword) {
        showError('signupConfirmPasswordError', 'Please confirm your password');
        isValid = false;
    } else if (password !== confirmPassword) {
        showError('signupConfirmPasswordError', 'Passwords do not match');
        isValid = false;
    }

    if (isValid) {
        // Check if user already exists
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const existingUser = users.find(u => u.email === email);

        if (existingUser) {
            showError('signupEmailError', 'Email already registered');
            showToast('Email already registered', 'error');
            return;
        }

        // Generate OTP
        const otp = generateOTP();
        storeOTP(email, otp, 'signup');
        
        // Show OTP step
        document.getElementById('signupStep1').style.display = 'none';
        document.getElementById('signupStep2').style.display = 'block';
        document.getElementById('signupEmailDisplay').textContent = email;
        
        // Clear OTP inputs
        for (let i = 1; i <= 6; i++) {
            document.getElementById('signupOtp' + i).value = '';
            document.getElementById('signupOtp' + i).classList.remove('filled');
        }
        document.getElementById('signupOtp1').focus();
        
        showToast(`OTP sent! Demo OTP: ${otp}`, 'info');
        console.log('Signup OTP:', otp);
    }
}

// Verify Signup OTP
function verifySignupOtp() {
    const email = document.getElementById('signupEmail').value.trim();
    const name = document.getElementById('signupName').value.trim();
    const role = document.getElementById('signupRole').value;
    const password = document.getElementById('signupPassword').value;
    
    let otp = '';
    for (let i = 1; i <= 6; i++) {
        otp += document.getElementById('signupOtp' + i).value;
    }
    
    if (otp.length !== 6) {
        showError('signupOtpError', 'Please enter the complete 6-digit OTP');
        return;
    }
    
    if (verifyOTP(email, otp, 'signup')) {
        // Create user
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const newUser = {
            id: Date.now(),
            name: name,
            email: email,
            role: role,
            password: password,
            avatar: null,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        
        // Clear OTP
        clearOTP(email, 'signup');
        
        showToast('Account created successfully! Please login.', 'success');
        
        // Clear form and switch to login
        document.getElementById('signupForm').reset();
        document.getElementById('signupStep1').style.display = 'block';
        document.getElementById('signupStep2').style.display = 'none';
        
        setTimeout(() => {
            showForm('login');
        }, 2000);
    } else {
        showError('signupOtpError', 'Invalid or expired OTP');
        showToast('Invalid OTP. Please try again.', 'error');
    }
}

// Back to signup step 1
function backToSignupStep1() {
    document.getElementById('signupStep1').style.display = 'block';
    document.getElementById('signupStep2').style.display = 'none';
}

// Clear all error messages
function clearAllErrors() {
    const errorMessages = document.querySelectorAll('.error-message');
    const errorInputs = document.querySelectorAll('input.error, select.error');

    errorMessages.forEach(msg => msg.textContent = '');
    errorInputs.forEach(input => input.classList.remove('error'));
}

// Show error message for a specific field
function showError(fieldId, message) {
    const errorElement = document.getElementById(fieldId);
    const inputElement = document.getElementById(fieldId.replace('Error', ''));
    
    if (errorElement) {
        errorElement.textContent = message;
    }
    if (inputElement) {
        inputElement.classList.add('error');
    }
}

// Validate email format
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Validate password strength
function validatePassword(password) {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return passwordRegex.test(password);
}

// Calculate password strength
function calculatePasswordStrength(password) {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    
    return strength;
}

// Update password strength indicator
function updatePasswordStrength(password) {
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');
    const strength = calculatePasswordStrength(password);
    
    strengthFill.className = 'strength-fill';
    
    if (password.length === 0) {
        strengthText.textContent = '';
    } else if (strength <= 2) {
        strengthFill.classList.add('weak');
        strengthText.textContent = 'Weak password';
    } else if (strength <= 4) {
        strengthFill.classList.add('medium');
        strengthText.textContent = 'Medium password';
    } else {
        strengthFill.classList.add('strong');
        strengthText.textContent = 'Strong password';
    }
}

// Login Form Validation and Submission
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const remember = document.querySelector('input[name="remember"]').checked;
    
    let isValid = true;
    clearAllErrors();

    // Validate email
    if (!email) {
        showError('loginEmailError', 'Email is required');
        isValid = false;
    } else if (!validateEmail(email)) {
        showError('loginEmailError', 'Please enter a valid email address');
        isValid = false;
    }

    // Validate password
    if (!password) {
        showError('loginPasswordError', 'Password is required');
        isValid = false;
    } else if (password.length < 6) {
        showError('loginPasswordError', 'Password must be at least 6 characters');
        isValid = false;
    }

    if (isValid) {
        // Show loading
        const submitBtn = this.querySelector('.submit-btn');
        submitBtn.classList.add('loading');
        
        // Simulate login API call
        setTimeout(() => {
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const user = users.find(u => u.email === email && u.password === password);

            if (user) {
                // Generate OTP for login verification
                const otp = generateOTP();
                storeOTP(email, otp, 'login');
                
                // Show OTP section
                document.getElementById('loginOtpSection').style.display = 'block';
                document.getElementById('loginSubmitBtn').style.display = 'none';
                
                // Clear OTP inputs
                for (let i = 1; i <= 6; i++) {
                    document.getElementById('otp' + i).value = '';
                    document.getElementById('otp' + i).classList.remove('filled');
                }
                document.getElementById('otp1').focus();
                
                showToast(`Login OTP: ${otp}`, 'info');
                console.log('Login OTP:', otp);
                showToast('OTP sent to your email. Please verify.', 'success');
            } else {
                showError('loginEmailError', 'Invalid email or password');
                showError('loginPasswordError', 'Invalid email or password');
                showToast('Invalid email or password', 'error');
            }
            
            submitBtn.classList.remove('loading');
        }, 1000);
    }
});

// Verify Login OTP
function verifyLoginOtp() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    let otp = '';
    for (let i = 1; i <= 6; i++) {
        otp += document.getElementById('otp' + i).value;
    }
    
    if (otp.length !== 6) {
        showError('loginOtpError', 'Please enter the complete 6-digit OTP');
        return;
    }
    
    if (verifyOTP(email, otp, 'login')) {
        // Get user
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            // Store logged in user
            const userData = { ...user };
            delete userData.password;
            
            const remember = document.querySelector('input[name="remember"]').checked;
            if (remember) {
                localStorage.setItem('currentUser', JSON.stringify(userData));
            } else {
                sessionStorage.setItem('currentUser', JSON.stringify(userData));
            }
            
            // Log activity
            logActivity(userData.id, 'login', 'User logged in');
            
            // Clear OTP
            clearOTP(email, 'login');
            
            showToast('Login successful! Redirecting...', 'success');
            
            // Redirect to dashboard after 1.5 seconds
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        }
    } else {
        showError('loginOtpError', 'Invalid or expired OTP');
        showToast('Invalid OTP. Please try again.', 'error');
    }
}

// Forgot Password Form
document.getElementById('forgotForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('forgotEmail').value.trim();
    
    let isValid = true;
    clearAllErrors();

    if (!email) {
        showError('forgotEmailError', 'Email is required');
        isValid = false;
    } else if (!validateEmail(email)) {
        showError('forgotEmailError', 'Please enter a valid email address');
        isValid = false;
    }

    if (isValid) {
        const submitBtn = this.querySelector('.submit-btn');
        submitBtn.classList.add('loading');
        
        // Simulate password reset email
        setTimeout(() => {
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const user = users.find(u => u.email === email);

            if (user) {
                // Generate reset token and OTP
                const resetToken = btoa(email + ':' + Date.now());
                const otp = generateOTP();
                
                localStorage.setItem('reset_' + resetToken, email);
                storeOTP(email, otp, 'forgot');
                
                showToast(`Reset OTP: ${otp}`, 'info');
                console.log('Reset OTP:', otp);
                
                // Redirect to reset form
                setTimeout(() => {
                    window.location.href = 'index.html?reset_token=' + resetToken;
                }, 1500);
            } else {
                showError('forgotEmailError', 'No account found with this email');
                showToast('No account found with this email', 'error');
            }
            
            submitBtn.classList.remove('loading');
        }, 1000);
    }
});

// Reset Password Form
document.getElementById('resetForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Get OTP
    let otp = '';
    for (let i = 1; i <= 6; i++) {
        otp += document.getElementById('resetOtp' + i).value;
    }
    
    const newPassword = document.getElementById('newPassword').value;
    const confirmNewPassword = document.getElementById('confirmNewPassword').value;
    
    let isValid = true;
    clearAllErrors();

    if (otp.length !== 6) {
        showError('resetOtpError', 'Please enter the complete 6-digit OTP');
        isValid = false;
    }

    if (!newPassword) {
        showError('newPasswordError', 'Password is required');
        isValid = false;
    } else if (!validatePassword(newPassword)) {
        showError('newPasswordError', 'Password must be at least 8 characters with 1 uppercase, 1 lowercase, and 1 number');
        isValid = false;
    }

    if (!confirmNewPassword) {
        showError('confirmNewPasswordError', 'Please confirm your password');
        isValid = false;
    } else if (newPassword !== confirmNewPassword) {
        showError('confirmNewPasswordError', 'Passwords do not match');
        isValid = false;
    }

    if (isValid) {
        const submitBtn = this.querySelector('.submit-btn');
        submitBtn.classList.add('loading');
        
        // Get reset token from URL
        const urlParams = new URLSearchParams(window.location.search);
        const resetToken = urlParams.get('reset_token');
        
        // Simulate password reset
        setTimeout(() => {
            const storedEmail = localStorage.getItem('reset_' + resetToken);
            
            if (storedEmail && verifyOTP(storedEmail, otp, 'forgot')) {
                // Verify OTP
                const users = JSON.parse(localStorage.getItem('users')) || [];
                const userIndex = users.findIndex(u => u.email === storedEmail);
                
                if (userIndex !== -1) {
                    users[userIndex].password = newPassword;
                    localStorage.setItem('users', JSON.stringify(users));
                    
                    // Clear reset token and OTP
                    localStorage.removeItem('reset_' + resetToken);
                    clearOTP(storedEmail, 'forgot');
                    
                    showToast('Password reset successful! Please login.', 'success');
                    
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 1500);
                }
            } else {
                showError('resetOtpError', 'Invalid or expired OTP');
                showToast('Invalid or expired OTP', 'error');
            }
            
            submitBtn.classList.remove('loading');
        }, 1000);
    }
});

// Real-time validation for signup form
document.getElementById('signupPassword').addEventListener('input', function() {
    updatePasswordStrength(this.value);
    
    const password = this.value;
    const errorElement = document.getElementById('signupPasswordError');
    
    if (password && !validatePassword(password)) {
        errorElement.textContent = 'Password must be at least 8 characters with 1 uppercase, 1 lowercase, and 1 number';
    } else {
        errorElement.textContent = '';
    }
});

document.getElementById('signupConfirmPassword').addEventListener('input', function() {
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = this.value;
    const errorElement = document.getElementById('signupConfirmPasswordError');
    
    if (confirmPassword && password !== confirmPassword) {
        errorElement.textContent = 'Passwords do not match';
    } else {
        errorElement.textContent = '';
    }
});

// Check authentication status
function isAuthenticated() {
    return localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
}

function getCurrentUser() {
    const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

function logout() {
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('currentUser');
    window.location.href = 'index.html';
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

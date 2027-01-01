// API Base URL
const API_URL = '/api';

/** Reads the server's answer, or explains that there is no server behind this page. */
async function readReply(response) {
    try {
        return await response.json();
    } catch {
        throw new Error('The SmartGriev server is not answering. Please try again in a minute.');
    }
}

// Modal Functions
function openModal(type) {
    const modal = document.getElementById(`${type}Modal`);
    if (modal) {
        modal.classList.add('active');
    }
}

function closeModal(type) {
    const modal = document.getElementById(`${type}Modal`);
    if (modal) {
        modal.classList.remove('active');
    }
}

function switchModal(from, to) {
    closeModal(from);
    openModal(to);
}

// Helper function to show login modal
function showLogin() {
    switchModal('register', 'login');
}

// Close modal on outside click
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('auth-modal')) {
        e.target.classList.remove('active');
    }
});

// Login Form Handler
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const errorDiv = document.getElementById('loginError');

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await readReply(response);

            if (!response.ok) {
                throw new Error(data.error || 'Login failed');
            }

            // Store token and user data
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            // Redirect based on role
            if (data.user.role === 'admin' || data.user.role === 'super_admin') {
                window.location.href = '/admin-dashboard.html';
            } else if (data.user.role === 'department_admin') {
                window.location.href = '/hod-dashboard.html';
            } else if (data.user.role === 'principal') {
                window.location.href = '/principal-dashboard.html';
            } else if (data.user.role === 'domain_admin') {
                window.location.href = '/domain-dashboard.html';
            } else {
                window.location.href = '/student-dashboard.html';
            }

        } catch (error) {
            errorDiv.textContent = error.message;
            errorDiv.classList.remove('hidden');
            setTimeout(() => errorDiv.classList.add('hidden'), 5000);
        }
    });
}

// UPDATED Register Form Handler with Confirm Password Validation
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('registerName').value.trim();
        const roll_number = document.getElementById('registerRollNumber').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const department = document.getElementById('registerDepartment').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('registerConfirmPassword').value;
        const errorDiv = document.getElementById('registerError');
        const successDiv = document.getElementById('registerSuccess');

        // Hide previous messages
        errorDiv.classList.add('hidden');
        successDiv.classList.add('hidden');

        // FRONTEND VALIDATION: Check if department is selected
        if (!department) {
            errorDiv.textContent = 'Please select your department';
            errorDiv.classList.remove('hidden');
            setTimeout(() => errorDiv.classList.add('hidden'), 5000);
            return;
        }

        // FRONTEND VALIDATION: Check if passwords match
        if (password !== confirmPassword) {
            errorDiv.textContent = 'Passwords do not match';
            errorDiv.classList.remove('hidden');
            setTimeout(() => errorDiv.classList.add('hidden'), 5000);
            return; // Stop submission
        }

        // FRONTEND VALIDATION: Check password length
        if (password.length < 6) {
            errorDiv.textContent = 'Password must be at least 6 characters long';
            errorDiv.classList.remove('hidden');
            setTimeout(() => errorDiv.classList.add('hidden'), 5000);
            return; // Stop submission
        }

        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    roll_number,
                    email,
                    department,  // ← NEW: Include department
                    password,
                    confirmPassword, // Send to backend for double-check
                    role: 'student'
                })
            });

            const data = await readReply(response);

            // HANDLE ERROR RESPONSE (Check both response.ok and data.success)
            if (!response.ok || data.success === false) {
                // Display the specific error message from backend
                errorDiv.textContent = data.message || data.error || 'Registration failed. Please try again.';
                errorDiv.classList.remove('hidden');
                successDiv.classList.add('hidden');
                setTimeout(() => errorDiv.classList.add('hidden'), 5000);
                return;
            }

            // HANDLE SUCCESS RESPONSE
            successDiv.textContent = data.message || 'Registration successful! Please login.';
            successDiv.classList.remove('hidden');
            errorDiv.classList.add('hidden');

            // Clear form
            registerForm.reset();

            // Auto-switch to login after 2 seconds
            setTimeout(() => {
                switchModal('register', 'login');
                successDiv.classList.add('hidden');
            }, 2000);

        } catch (error) {
            console.error('Registration error:', error);
            errorDiv.textContent = error.message || 'Registration failed. Please try again.';
            errorDiv.classList.remove('hidden');
            successDiv.classList.add('hidden');
            setTimeout(() => errorDiv.classList.add('hidden'), 5000);
        }
    });
}

// Check if user is already logged in
function checkAuth() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (token && user.role) {
        // Redirect to appropriate dashboard
        if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
            if (user.role === 'admin') {
                window.location.href = '/admin-dashboard';
            } else {
                window.location.href = '/student-dashboard';
            }
        }
    }
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
}

// Check auth on page load
if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
    checkAuth();
}

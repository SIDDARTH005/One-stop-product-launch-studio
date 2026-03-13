// Initialize AOS
AOS.init({
    duration: 1000,
    once: true,
    offset: 100
});

// Particles.js Background
particlesJS('particles-js', {
    particles: {
        number: {
            value: 80,
            density: {
                enable: true,
                value_area: 800
            }
        },
        color: {
            value: '#6366f1'
        },
        shape: {
            type: 'circle'
        },
        opacity: {
            value: 0.5,
            random: false
        },
        size: {
            value: 3,
            random: true
        },
        line_linked: {
            enable: true,
            distance: 150,
            color: '#6366f1',
            opacity: 0.4,
            width: 1
        },
        move: {
            enable: true,
            speed: 6,
            direction: 'none',
            random: false,
            straight: false,
            out_mode: 'out',
            bounce: false
        }
    },
    interactivity: {
        detect_on: 'canvas',
        events: {
            onhover: {
                enable: true,
                mode: 'repulse'
            },
            onclick: {
                enable: true,
                mode: 'push'
            },
            resize: true
        }
    },
    retina_detect: true
});

// Navbar Scroll Effect
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile Menu Toggle
document.querySelector('.mobile-menu-btn')?.addEventListener('click', function() {
    document.querySelector('.nav-links').classList.toggle('active');
});

// Smooth Scroll for Navigation Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Auth Modal Functions
function showLoginModal() {
    document.getElementById('authModal').classList.add('active');
    showLogin();
}

function showRegisterModal() {
    document.getElementById('authModal').classList.add('active');
    showRegister();
}

function closeAuthModal() {
    document.getElementById('authModal').classList.remove('active');
}

function showLogin() {
    document.getElementById('loginContainer').classList.add('active');
    document.getElementById('registerContainer').classList.remove('active');
    document.getElementById('switchToLogin').style.display = 'none';
    document.getElementById('switchToRegister').style.display = 'block';
}

function showRegister() {
    document.getElementById('registerContainer').classList.add('active');
    document.getElementById('loginContainer').classList.remove('active');
    document.getElementById('switchToRegister').style.display = 'none';
    document.getElementById('switchToLogin').style.display = 'block';
}

// Password Toggle
document.querySelectorAll('.password-toggle').forEach(button => {
    button.addEventListener('click', function() {
        const input = this.previousElementSibling;
        const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
        input.setAttribute('type', type);
        this.querySelector('i').classList.toggle('fa-eye');
        this.querySelector('i').classList.toggle('fa-eye-slash');
    });
});

// Handle Login
function handleLogin(event) {
    event.preventDefault();
    
    // Get form data
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const remember = document.querySelector('#loginForm .checkbox input').checked;
    
    // Validate
    if (!email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    // Show loading state
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // Store user data if remember me is checked
        if (remember) {
            localStorage.setItem('userEmail', email);
        }
        
        // Set session
        sessionStorage.setItem('isLoggedIn', 'true');
        sessionStorage.setItem('userName', 'John Doe');
        sessionStorage.setItem('userEmail', email);
        
        // Update dashboard user name
        document.getElementById('dashboardUserName').textContent = 'John Doe';
        
        // Hide landing page and show dashboard
        document.getElementById('landingPage').style.display = 'none';
        document.getElementById('authModal').classList.remove('active');
        document.getElementById('dashboard').style.display = 'flex';
        
        // Load default page
        loadPage('dashboard');
        
        // Show welcome notification
        showNotification('Welcome back, John!', 'success');
        
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

// Handle Register
function handleRegister(event) {
    event.preventDefault();
    
    // Get form data
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const phone = document.getElementById('registerPhone').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    const terms = document.querySelector('#registerForm .checkbox input').checked;
    
    // Validate
    if (!name || !email || !phone || !password || !confirmPassword) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    if (!isValidPhone(phone)) {
        showNotification('Please enter a valid phone number', 'error');
        return;
    }
    
    if (password.length < 8) {
        showNotification('Password must be at least 8 characters long', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }
    
    if (!terms) {
        showNotification('Please agree to the Terms and Privacy Policy', 'error');
        return;
    }
    
    // Show loading state
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // Store user data
        localStorage.setItem('userName', name);
        localStorage.setItem('userEmail', email);
        
        // Set session
        sessionStorage.setItem('isLoggedIn', 'true');
        sessionStorage.setItem('userName', name);
        sessionStorage.setItem('userEmail', email);
        
        // Update dashboard user name
        document.getElementById('dashboardUserName').textContent = name;
        
        // Hide landing page and show dashboard
        document.getElementById('landingPage').style.display = 'none';
        document.getElementById('authModal').classList.remove('active');
        document.getElementById('dashboard').style.display = 'flex';
        
        // Load default page
        loadPage('dashboard');
        
        // Show welcome notification
        showNotification(`Welcome, ${name}!`, 'success');
        
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

// Validation Functions
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function isValidPhone(phone) {
    const re = /^[0-9]{10}$/;
    return re.test(phone.replace(/[^0-9]/g, ''));
}

// Notification System
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add to document
    document.body.appendChild(notification);
    
    // Show with animation
    setTimeout(() => notification.classList.add('show'), 100);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Logout
function logout() {
    // Clear session
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('userName');
    sessionStorage.removeItem('userEmail');
    
    // Hide dashboard and show landing page
    document.getElementById('dashboard').style.display = 'none';
    document.getElementById('landingPage').style.display = 'block';
    window.scrollTo(0, 0);
    
    showNotification('Logged out successfully', 'success');
}

// Check if user is already logged in
window.addEventListener('load', function() {
    if (sessionStorage.getItem('isLoggedIn') === 'true') {
        document.getElementById('landingPage').style.display = 'none';
        document.getElementById('dashboard').style.display = 'flex';
        document.getElementById('dashboardUserName').textContent = sessionStorage.getItem('userName') || 'John Doe';
        loadPage('dashboard');
    }
});

// Load Dashboard Pages
function loadPage(page) {
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === page) {
            item.classList.add('active');
        }
    });
    
    // Load page content
    const contentDiv = document.getElementById('pageContent');
    
    switch(page) {
        case 'dashboard':
            contentDiv.innerHTML = getDashboardHTML();
            setTimeout(() => {
                initializeDashboardCharts();
            }, 100);
            break;
        case 'launch':
            contentDiv.innerHTML = getLaunchPageHTML();
            setTimeout(() => {
                initializeLaunchPage();
            }, 100);
            break;
        case 'products':
            contentDiv.innerHTML = getProductsPageHTML();
            break;
        case 'images':
            contentDiv.innerHTML = getImageStudioHTML();
            setTimeout(() => {
                initializeImageStudio();
            }, 100);
            break;
        case 'packaging':
            contentDiv.innerHTML = getPackagingPageHTML();
            setTimeout(() => {
                initializePackagingDesigner();
            }, 100);
            break;
        case 'compliance':
            contentDiv.innerHTML = getCompliancePageHTML();
            break;
        case 'analytics':
            contentDiv.innerHTML = getAnalyticsPageHTML();
            setTimeout(() => {
                initializeAnalyticsCharts();
            }, 100);
            break;
        case 'settings':
            contentDiv.innerHTML = getSettingsPageHTML();
            setTimeout(() => {
                initializeSettings();
            }, 100);
            break;
    }
}

// Dashboard Page HTML
function getDashboardHTML() {
    return `
        <div class="dashboard-page active">
            <div class="page-header">
                <h1>Dashboard</h1>
                <div class="header-actions">
                    <button class="btn-outline" onclick="loadPage('launch')">
                        <i class="fas fa-plus"></i>
                        New Launch
                    </button>
                    <button class="btn-primary" onclick="exportReport()">
                        <i class="fas fa-download"></i>
                        Export Report
                    </button>
                </div>
            </div>
            
            <div class="stats-grid">
                <div class="stat-card glass-card" data-aos="fade-up">
                    <div class="stat-icon">
                        <i class="fas fa-box"></i>
                    </div>
                    <div class="stat-details">
                        <h3>Total Products</h3>
                        <div class="stat-number">24</div>
                        <div class="stat-change positive">
                            <i class="fas fa-arrow-up"></i>
                            +12% from last month
                        </div>
                    </div>
                </div>
                
                <div class="stat-card glass-card" data-aos="fade-up" data-aos-delay="100">
                    <div class="stat-icon">
                        <i class="fas fa-rocket"></i>
                    </div>
                    <div class="stat-details">
                        <h3>Launches This Month</h3>
                        <div class="stat-number">8</div>
                        <div class="stat-change positive">
                            <i class="fas fa-arrow-up"></i>
                            +3 vs last month
                        </div>
                    </div>
                </div>
                
                <div class="stat-card glass-card" data-aos="fade-up" data-aos-delay="200">
                    <div class="stat-icon">
                        <i class="fas fa-eye"></i>
                    </div>
                    <div class="stat-details">
                        <h3>Total Views</h3>
                        <div class="stat-number">12.5K</div>
                        <div class="stat-change positive">
                            <i class="fas fa-arrow-up"></i>
                            +28% from last month
                        </div>
                    </div>
                </div>
                
                <div class="stat-card glass-card" data-aos="fade-up" data-aos-delay="300">
                    <div class="stat-icon">
                        <i class="fas fa-rupee-sign"></i>
                    </div>
                    <div class="stat-details">
                        <h3>Revenue</h3>
                        <div class="stat-number">₹45,678</div>
                        <div class="stat-change positive">
                            <i class="fas fa-arrow-up"></i>
                            +15% from last month
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="charts-grid">
                <div class="chart-card glass-card" data-aos="fade-right">
                    <h3>Product Performance</h3>
                    <div class="chart-container">
                        <canvas id="performanceChart"></canvas>
                    </div>
                </div>
                
                <div class="chart-card glass-card" data-aos="fade-left">
                    <h3>Marketplace Distribution</h3>
                    <div class="chart-container">
                        <canvas id="distributionChart"></canvas>
                    </div>
                </div>
            </div>
            
            <div class="recent-activity glass-card" data-aos="fade-up">
                <h3>Recent Activity</h3>
                <div class="activity-list">
                    <div class="activity-item">
                        <div class="activity-icon">
                            <i class="fas fa-rocket"></i>
                        </div>
                        <div class="activity-details">
                            <h4>New Product Launched</h4>
                            <p>Handmade Wooden Bowl on Amazon</p>
                        </div>
                        <div class="activity-time">2 hours ago</div>
                    </div>
                    
                    <div class="activity-item">
                        <div class="activity-icon">
                            <i class="fas fa-image"></i>
                        </div>
                        <div class="activity-details">
                            <h4>Images Generated</h4>
                            <p>8 professional photos created for Ceramic Vase</p>
                        </div>
                        <div class="activity-time">5 hours ago</div>
                    </div>
                    
                    <div class="activity-item">
                        <div class="activity-icon">
                            <i class="fas fa-check-circle"></i>
                        </div>
                        <div class="activity-details">
                            <h4>Compliance Check Passed</h4>
                            <p>BIS certification verified for Electronic Gadget</p>
                        </div>
                        <div class="activity-time">1 day ago</div>
                    </div>
                    
                    <div class="activity-item">
                        <div class="activity-icon">
                            <i class="fas fa-box-open"></i>
                        </div>
                        <div class="activity-details">
                            <h4>Packaging Template Created</h4>
                            <p>Custom dieline generated for Gift Box</p>
                        </div>
                        <div class="activity-time">2 days ago</div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Launch Page HTML
function getLaunchPageHTML() {
    return `
        <div class="dashboard-page active">
            <div class="page-header">
                <h1>Launch New Product</h1>
                <div class="header-actions">
                    <button class="btn-outline" onclick="saveDraft()">
                        <i class="fas fa-save"></i>
                        Save Draft
                    </button>
                </div>
            </div>
            
            <div class="launch-container">
                <div class="upload-section glass-card">
                    <div class="upload-area" id="productUploadArea" onclick="document.getElementById('productFile').click()">
                        <i class="fas fa-cloud-upload-alt"></i>
                        <h3>Upload Product Photo</h3>
                        <p>Drag & drop or click to upload</p>
                        <p class="small">Supports: JPG, PNG, WEBP (Max 16MB)</p>
                        <input type="file" id="productFile" accept="image/*" hidden onchange="handleProductUpload(this)">
                    </div>
                    
                    <div class="or-divider">
                        <span>or</span>
                    </div>
                    
                    <div class="manual-entry">
                        <textarea id="productDescription" placeholder="Describe your product in detail... (e.g., Handmade wooden serving bowl, 8 inches diameter, natural finish)" rows="4"></textarea>
                        <button class="btn-outline" onclick="analyzeDescription()">
                            <i class="fas fa-search"></i>
                            Analyze Description
                        </button>
                    </div>
                </div>
                
                <div class="preview-section glass-card" id="previewSection" style="display: none;">
                    <h3>Product Preview</h3>
                    <div class="product-preview">
                        <img id="previewImage" src="" alt="Product Preview">
                    </div>
                </div>
                
                <div class="options-section glass-card">
                    <h3>Launch Options</h3>
                    
                    <div class="options-grid">
                        <div class="option-group">
                            <label>Marketplace</label>
                            <select id="marketplaceSelect" class="form-select">
                                <option value="amazon">Amazon</option>
                                <option value="flipkart">Flipkart</option>
                                <option value="both">Both Marketplaces</option>
                            </select>
                        </div>
                        
                        <div class="option-group">
                            <label>Image Style</label>
                            <select id="imageStyleSelect" class="form-select">
                                <option value="professional">Professional Studio</option>
                                <option value="lifestyle">Lifestyle</option>
                                <option value="minimalist">Minimalist</option>
                                <option value="creative">Creative</option>
                            </select>
                        </div>
                        
                        <div class="option-group">
                            <label>Packaging Type</label>
                            <select id="packagingSelect" class="form-select">
                                <option value="standard">Standard Box</option>
                                <option value="premium">Premium Gift Box</option>
                                <option value="eco">Eco-Friendly</option>
                                <option value="custom">Custom Design</option>
                            </select>
                        </div>
                        
                        <div class="option-group">
                            <label>Compliance Level</label>
                            <select id="complianceSelect" class="form-select">
                                <option value="basic">Basic Check</option>
                                <option value="comprehensive">Comprehensive</option>
                                <option value="export">Export Ready</option>
                            </select>
                        </div>
                    </div>
                    
                    <button class="btn-primary btn-block btn-large" onclick="startLaunch()" id="startLaunchBtn" disabled>
                        <i class="fas fa-magic"></i>
                        Start AI Analysis
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Products Page HTML
function getProductsPageHTML() {
    return `
        <div class="dashboard-page active">
            <div class="page-header">
                <h1>My Products</h1>
                <div class="header-actions">
                    <button class="btn-primary" onclick="loadPage('launch')">
                        <i class="fas fa-plus"></i>
                        Add Product
                    </button>
                </div>
            </div>
            
            <div class="products-grid">
                <div class="product-card glass-card" data-aos="fade-up">
                    <div class="product-image">
                        <img src="https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=400" alt="Product">
                        <span class="product-status active">Active</span>
                    </div>
                    <div class="product-details">
                        <h3>Handmade Wooden Bowl</h3>
                        <p class="product-category">Home & Kitchen</p>
                        <div class="product-meta">
                            <span><i class="fas fa-store"></i> Amazon</span>
                            <span><i class="fas fa-eye"></i> 2.5K views</span>
                        </div>
                        <div class="product-price">₹899</div>
                        <div class="product-actions">
                            <button class="btn-icon" onclick="editProduct(1)"><i class="fas fa-edit"></i></button>
                            <button class="btn-icon" onclick="viewProduct(1)"><i class="fas fa-eye"></i></button>
                            <button class="btn-icon" onclick="duplicateProduct(1)"><i class="fas fa-copy"></i></button>
                        </div>
                    </div>
                </div>
                
                <div class="product-card glass-card" data-aos="fade-up" data-aos-delay="100">
                    <div class="product-image">
                        <img src="https://images.unsplash.com/photo-1564419433976-4f9b23b7e9d3?w=400" alt="Product">
                        <span class="product-status pending">Pending</span>
                    </div>
                    <div class="product-details">
                        <h3>Ceramic Coffee Mug</h3>
                        <p class="product-category">Kitchen & Dining</p>
                        <div class="product-meta">
                            <span><i class="fas fa-store"></i> Flipkart</span>
                            <span><i class="fas fa-eye"></i> 1.2K views</span>
                        </div>
                        <div class="product-price">₹499</div>
                        <div class="product-actions">
                            <button class="btn-icon" onclick="editProduct(2)"><i class="fas fa-edit"></i></button>
                            <button class="btn-icon" onclick="viewProduct(2)"><i class="fas fa-eye"></i></button>
                            <button class="btn-icon" onclick="duplicateProduct(2)"><i class="fas fa-copy"></i></button>
                        </div>
                    </div>
                </div>
                
                <div class="product-card glass-card" data-aos="fade-up" data-aos-delay="200">
                    <div class="product-image">
                        <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400" alt="Product">
                        <span class="product-status draft">Draft</span>
                    </div>
                    <div class="product-details">
                        <h3>Leather Wallet</h3>
                        <p class="product-category">Fashion</p>
                        <div class="product-meta">
                            <span><i class="fas fa-store"></i> Both</span>
                            <span><i class="fas fa-eye"></i> 0 views</span>
                        </div>
                        <div class="product-price">₹1,299</div>
                        <div class="product-actions">
                            <button class="btn-icon" onclick="editProduct(3)"><i class="fas fa-edit"></i></button>
                            <button class="btn-icon" onclick="viewProduct(3)"><i class="fas fa-eye"></i></button>
                            <button class="btn-icon" onclick="duplicateProduct(3)"><i class="fas fa-copy"></i></button>
                        </div>
                    </div>
                </div>
                
                <div class="product-card glass-card" data-aos="fade-up" data-aos-delay="300">
                    <div class="product-image">
                        <img src="https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400" alt="Product">
                        <span class="product-status active">Active</span>
                    </div>
                    <div class="product-details">
                        <h3>Brass Decorative Vase</h3>
                        <p class="product-category">Home Decor</p>
                        <div class="product-meta">
                            <span><i class="fas fa-store"></i> Amazon</span>
                            <span><i class="fas fa-eye"></i> 3.8K views</span>
                        </div>
                        <div class="product-price">₹2,499</div>
                        <div class="product-actions">
                            <button class="btn-icon" onclick="editProduct(4)"><i class="fas fa-edit"></i></button>
                            <button class="btn-icon" onclick="viewProduct(4)"><i class="fas fa-eye"></i></button>
                            <button class="btn-icon" onclick="duplicateProduct(4)"><i class="fas fa-copy"></i></button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Image Studio HTML
function getImageStudioHTML() {
    return `
        <div class="dashboard-page active">
            <div class="page-header">
                <h1>AI Image Studio</h1>
                <div class="header-actions">
                    <button class="btn-primary" onclick="generateNewImages()">
                        <i class="fas fa-wand-magic"></i>
                        Generate New
                    </button>
                </div>
            </div>
            
            <div class="image-studio-container">
                <div class="image-controls glass-card">
                    <h3>Image Settings</h3>
                    
                    <div class="control-group">
                        <label>Style Preset</label>
                        <div class="style-presets">
                            <div class="style-preset active" data-style="professional">
                                <i class="fas fa-camera"></i>
                                <span>Professional</span>
                            </div>
                            <div class="style-preset" data-style="lifestyle">
                                <i class="fas fa-tree"></i>
                                <span>Lifestyle</span>
                            </div>
                            <div class="style-preset" data-style="minimal">
                                <i class="fas fa-circle"></i>
                                <span>Minimal</span>
                            </div>
                            <div class="style-preset" data-style="creative">
                                <i class="fas fa-paint-brush"></i>
                                <span>Creative</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="control-group">
                        <label>Background</label>
                        <select class="form-select" id="bgSelect">
                            <option value="white">White (Pure)</option>
                            <option value="gradient">Gradient</option>
                            <option value="studio">Studio</option>
                            <option value="outdoor">Outdoor</option>
                            <option value="custom">Custom Scene</option>
                        </select>
                    </div>
                    
                    <div class="control-group">
                        <label>Lighting</label>
                        <select class="form-select" id="lightingSelect">
                            <option value="studio">Studio Lighting</option>
                            <option value="natural">Natural Light</option>
                            <option value="dramatic">Dramatic</option>
                            <option value="soft">Soft Box</option>
                        </select>
                    </div>
                    
                    <div class="control-group">
                        <label>Resolution</label>
                        <select class="form-select" id="resolutionSelect">
                            <option value="1024">1024x1024 (Standard)</option>
                            <option value="2048">2048x2048 (HD)</option>
                            <option value="4096">4096x4096 (4K)</option>
                        </select>
                    </div>
                    
                    <div class="control-group">
                        <label>Number of Images</label>
                        <input type="range" id="imageCount" min="1" max="10" value="4" step="1">
                        <span id="imageCountValue">4</span>
                    </div>
                    
                    <button class="btn-primary btn-block" onclick="renderImages()">
                        <i class="fas fa-play"></i>
                        Generate Images
                    </button>
                </div>
                
                <div class="image-gallery glass-card">
                    <h3>Generated Images</h3>
                    <div class="gallery-grid" id="imageGallery">
                        <div class="gallery-item">
                            <img src="https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=400" alt="Generated 1">
                            <div class="gallery-item-overlay">
                                <button class="btn-icon" onclick="downloadImage(1)"><i class="fas fa-download"></i></button>
                                <button class="btn-icon" onclick="editImage(1)"><i class="fas fa-edit"></i></button>
                            </div>
                        </div>
                        
                        <div class="gallery-item">
                            <img src="https://images.unsplash.com/photo-1564419433976-4f9b23b7e9d3?w=400" alt="Generated 2">
                            <div class="gallery-item-overlay">
                                <button class="btn-icon" onclick="downloadImage(2)"><i class="fas fa-download"></i></button>
                                <button class="btn-icon" onclick="editImage(2)"><i class="fas fa-edit"></i></button>
                            </div>
                        </div>
                        
                        <div class="gallery-item">
                            <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400" alt="Generated 3">
                            <div class="gallery-item-overlay">
                                <button class="btn-icon" onclick="downloadImage(3)"><i class="fas fa-download"></i></button>
                                <button class="btn-icon" onclick="editImage(3)"><i class="fas fa-edit"></i></button>
                            </div>
                        </div>
                        
                        <div class="gallery-item">
                            <img src="https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400" alt="Generated 4">
                            <div class="gallery-item-overlay">
                                <button class="btn-icon" onclick="downloadImage(4)"><i class="fas fa-download"></i></button>
                                <button class="btn-icon" onclick="editImage(4)"><i class="fas fa-edit"></i></button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Packaging Page HTML
function getPackagingPageHTML() {
    return `
        <div class="dashboard-page active">
            <div class="page-header">
                <h1>Packaging Designer</h1>
                <div class="header-actions">
                    <button class="btn-primary" onclick="exportPackaging()">
                        <i class="fas fa-download"></i>
                        Export All
                    </button>
                </div>
            </div>
            
            <div class="packaging-container">
                <div class="packaging-controls glass-card">
                    <h3>Box Dimensions</h3>
                    
                    <div class="dimension-inputs">
                        <div class="input-group">
                            <label>Length (cm)</label>
                            <input type="number" id="boxLength" value="20" min="1" max="100" step="0.5">
                        </div>
                        
                        <div class="input-group">
                            <label>Width (cm)</label>
                            <input type="number" id="boxWidth" value="15" min="1" max="100" step="0.5">
                        </div>
                        
                        <div class="input-group">
                            <label>Height (cm)</label>
                            <input type="number" id="boxHeight" value="10" min="1" max="100" step="0.5">
                        </div>
                    </div>
                    
                    <div class="control-group">
                        <label>Box Style</label>
                        <select class="form-select" id="boxStyle">
                            <option value="standard">Standard Box</option>
                            <option value="mailer">Mailer Box</option>
                            <option value="gift">Gift Box</option>
                            <option value="pizza">Pizza Box</option>
                            <option value="shoe">Shoe Box</option>
                        </select>
                    </div>
                    
                    <div class="control-group">
                        <label>Material</label>
                        <select class="form-select" id="boxMaterial">
                            <option value="cardboard">Cardboard</option>
                            <option value="kraft">Kraft Paper</option>
                            <option value="corrugated">Corrugated</option>
                            <option value="rigid">Rigid Box</option>
                        </select>
                    </div>
                    
                    <div class="control-group">
                        <label>Add Handles?</label>
                        <div class="toggle-switch">
                            <input type="checkbox" id="addHandles">
                            <label for="addHandles">Yes</label>
                        </div>
                    </div>
                    
                    <div class="control-group">
                        <label>Add Window?</label>
                        <div class="toggle-switch">
                            <input type="checkbox" id="addWindow">
                            <label for="addWindow">Yes</label>
                        </div>
                    </div>
                    
                    <button class="btn-primary btn-block" onclick="generatePackaging()">
                        <i class="fas fa-cube"></i>
                        Generate Template
                    </button>
                </div>
                
                <div class="packaging-preview glass-card">
                    <h3>3D Preview</h3>
                    <div class="box-preview" id="boxPreview">
                        <div class="box-3d">
                            <div class="box-face front"></div>
                            <div class="box-face back"></div>
                            <div class="box-face right"></div>
                            <div class="box-face left"></div>
                            <div class="box-face top"></div>
                            <div class="box-face bottom"></div>
                        </div>
                    </div>
                    
                    <div class="dieline-preview">
                        <h4>Dieline Template</h4>
                        <img src="assets/dieline-sample.png" alt="Dieline" id="dielineImage">
                        <div class="dieline-actions">
                            <button class="btn-outline" onclick="downloadDieline('pdf')">
                                <i class="fas fa-file-pdf"></i>
                                Download PDF
                            </button>
                            <button class="btn-outline" onclick="downloadDieline('svg')">
                                <i class="fas fa-file-code"></i>
                                Download SVG
                            </button>
                            <button class="btn-outline" onclick="downloadDieline('dxf')">
                                <i class="fas fa-draw-polygon"></i>
                                Download DXF
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Compliance Page HTML
function getCompliancePageHTML() {
    return `
        <div class="dashboard-page active">
            <div class="page-header">
                <h1>Compliance Center</h1>
                <div class="header-actions">
                    <button class="btn-primary" onclick="runComplianceCheck()">
                        <i class="fas fa-shield-alt"></i>
                        Run New Check
                    </button>
                </div>
            </div>
            
            <div class="compliance-container">
                <div class="compliance-summary glass-card">
                    <h3>Compliance Overview</h3>
                    
                    <div class="summary-stats">
                        <div class="summary-item">
                            <span class="label">Products Checked</span>
                            <span class="value">18</span>
                        </div>
                        <div class="summary-item">
                            <span class="label">Compliant</span>
                            <span class="value success">15</span>
                        </div>
                        <div class="summary-item">
                            <span class="label">Non-Compliant</span>
                            <span class="value warning">2</span>
                        </div>
                        <div class="summary-item">
                            <span class="label">Pending</span>
                            <span class="value">1</span>
                        </div>
                    </div>
                </div>
                
                <div class="compliance-categories glass-card">
                    <h3>Regulatory Categories</h3>
                    
                    <div class="category-list">
                        <div class="category-item">
                            <div class="category-header" onclick="toggleCategory('bis')">
                                <i class="fas fa-certificate"></i>
                                <span>BIS Certification</span>
                                <i class="fas fa-chevron-down"></i>
                            </div>
                            <div class="category-content" id="bisContent">
                                <ul>
                                    <li><i class="fas fa-check success"></i> Electronics: IS 13252 (Valid)</li>
                                    <li><i class="fas fa-check success"></i> Toys: IS 9873 (Valid)</li>
                                    <li><i class="fas fa-clock warning"></i> Appliances: IS 302 (Pending)</li>
                                </ul>
                            </div>
                        </div>
                        
                        <div class="category-item">
                            <div class="category-header" onclick="toggleCategory('fssai')">
                                <i class="fas fa-utensils"></i>
                                <span>FSSAI Compliance</span>
                                <i class="fas fa-chevron-down"></i>
                            </div>
                            <div class="category-content" id="fssaiContent">
                                <ul>
                                    <li><i class="fas fa-check success"></i> Food Products: License #123456</li>
                                    <li><i class="fas fa-check success"></i> Packaging: Food Grade</li>
                                </ul>
                            </div>
                        </div>
                        
                        <div class="category-item">
                            <div class="category-header" onclick="toggleCategory('legal')">
                                <i class="fas fa-gavel"></i>
                                <span>Legal Metrology</span>
                                <i class="fas fa-chevron-down"></i>
                            </div>
                            <div class="category-content" id="legalContent">
                                <ul>
                                    <li><i class="fas fa-check success"></i> MRP Labeling: Compliant</li>
                                    <li><i class="fas fa-check success"></i> Manufacturing Date: Present</li>
                                    <li><i class="fas fa-exclamation-triangle warning"></i> Importer Details: Missing</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="compliance-requirements glass-card">
                    <h3>Requirements by Category</h3>
                    
                    <table class="requirements-table">
                        <thead>
                            <tr>
                                <th>Product Category</th>
                                <th>Required Certifications</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Electronics</td>
                                <td>BIS, RoHS</td>
                                <td><span class="badge success">Compliant</span></td>
                                <td><button class="btn-icon" onclick="viewDetails('electronics')"><i class="fas fa-eye"></i></button></td>
                            </tr>
                            <tr>
                                <td>Food Products</td>
                                <td>FSSAI, AGMARK</td>
                                <td><span class="badge success">Compliant</span></td>
                                <td><button class="btn-icon" onclick="viewDetails('food')"><i class="fas fa-eye"></i></button></td>
                            </tr>
                            <tr>
                                <td>Toys</td>
                                <td>BIS, ASTM</td>
                                <td><span class="badge warning">Pending</span></td>
                                <td><button class="btn-icon" onclick="viewDetails('toys')"><i class="fas fa-eye"></i></button></td>
                            </tr>
                            <tr>
                                <td>Textiles</td>
                                <td>Textile Committee</td>
                                <td><span class="badge success">Compliant</span></td>
                                <td><button class="btn-icon" onclick="viewDetails('textiles')"><i class="fas fa-eye"></i></button></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}

// Analytics Page HTML
function getAnalyticsPageHTML() {
    return `
        <div class="dashboard-page active">
            <div class="page-header">
                <h1>Analytics</h1>
                <div class="header-actions">
                    <select id="timeRange" class="form-select" onchange="updateAnalytics()">
                        <option value="7">Last 7 Days</option>
                        <option value="30" selected>Last 30 Days</option>
                        <option value="90">Last 90 Days</option>
                        <option value="365">Last Year</option>
                    </select>
                    <button class="btn-primary" onclick="exportAnalytics()">
                        <i class="fas fa-download"></i>
                        Export Data
                    </button>
                </div>
            </div>
            
            <div class="analytics-grid">
                <div class="chart-card glass-card">
                    <h3>Sales Performance</h3>
                    <div class="chart-container">
                        <canvas id="salesChart"></canvas>
                    </div>
                </div>
                
                <div class="chart-card glass-card">
                    <h3>Traffic Sources</h3>
                    <div class="chart-container">
                        <canvas id="trafficChart"></canvas>
                    </div>
                </div>
                
                <div class="chart-card glass-card">
                    <h3>Top Products</h3>
                    <div class="chart-container">
                        <canvas id="topProductsChart"></canvas>
                    </div>
                </div>
                
                <div class="chart-card glass-card">
                    <h3>Marketplace Performance</h3>
                    <div class="chart-container">
                        <canvas id="marketplaceChart"></canvas>
                    </div>
                </div>
            </div>
            
            <div class="analytics-table glass-card">
                <h3>Product Performance Details</h3>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Views</th>
                            <th>Clicks</th>
                            <th>CTR</th>
                            <th>Sales</th>
                            <th>Revenue</th>
                            <th>Conversion</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Handmade Wooden Bowl</td>
                            <td>2,543</td>
                            <td>432</td>
                            <td>17.0%</td>
                            <td>45</td>
                            <td>₹40,455</td>
                            <td>10.4%</td>
                        </tr>
                        <tr>
                            <td>Ceramic Coffee Mug</td>
                            <td>1,876</td>
                            <td>298</td>
                            <td>15.9%</td>
                            <td>32</td>
                            <td>₹15,968</td>
                            <td>10.7%</td>
                        </tr>
                        <tr>
                            <td>Leather Wallet</td>
                            <td>987</td>
                            <td>156</td>
                            <td>15.8%</td>
                            <td>18</td>
                            <td>₹23,382</td>
                            <td>11.5%</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

// Settings Page HTML
function getSettingsPageHTML() {
    return `
        <div class="dashboard-page active">
            <div class="page-header">
                <h1>Settings</h1>
                <div class="header-actions">
                    <button class="btn-primary" onclick="saveSettings()">
                        <i class="fas fa-save"></i>
                        Save Changes
                    </button>
                </div>
            </div>
            
            <div class="settings-container">
                <div class="settings-nav glass-card">
                    <button class="settings-nav-item active" onclick="showSettingsTab('profile')">
                        <i class="fas fa-user"></i>
                        Profile
                    </button>
                    <button class="settings-nav-item" onclick="showSettingsTab('account')">
                        <i class="fas fa-lock"></i>
                        Account
                    </button>
                    <button class="settings-nav-item" onclick="showSettingsTab('notifications')">
                        <i class="fas fa-bell"></i>
                        Notifications
                    </button>
                    <button class="settings-nav-item" onclick="showSettingsTab('marketplaces')">
                        <i class="fas fa-store"></i>
                        Marketplaces
                    </button>
                    <button class="settings-nav-item" onclick="showSettingsTab('billing')">
                        <i class="fas fa-credit-card"></i>
                        Billing
                    </button>
                    <button class="settings-nav-item" onclick="showSettingsTab('api')">
                        <i class="fas fa-code"></i>
                        API Keys
                    </button>
                </div>
                
                <div class="settings-content glass-card" id="settingsContent">
                    <!-- Profile Settings -->
                    <div class="settings-tab active" id="profileTab">
                        <h3>Profile Information</h3>
                        
                        <div class="settings-form">
                            <div class="form-group">
                                <label>Profile Picture</label>
                                <div class="profile-pic-upload">
                                    <img src="https://ui-avatars.com/api/?name=John+Doe&background=6366f1&color=fff&size=128" alt="Profile">
                                    <button class="btn-outline" onclick="uploadProfilePic()">
                                        <i class="fas fa-camera"></i>
                                        Change Photo
                                    </button>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label>Full Name</label>
                                <input type="text" class="form-input" value="John Doe" id="profileName">
                            </div>
                            
                            <div class="form-group">
                                <label>Email Address</label>
                                <input type="email" class="form-input" value="john.doe@example.com" id="profileEmail">
                            </div>
                            
                            <div class="form-group">
                                <label>Phone Number</label>
                                <input type="tel" class="form-input" value="+91 98765 43210" id="profilePhone">
                            </div>
                            
                            <div class="form-group">
                                <label>Business Name</label>
                                <input type="text" class="form-input" value="John's Handicrafts" id="profileBusiness">
                            </div>
                            
                            <div class="form-group">
                                <label>GST Number</label>
                                <input type="text" class="form-input" value="27AAPFU0939F1ZV" id="profileGST">
                            </div>
                        </div>
                    </div>
                    
                    <!-- Account Settings -->
                    <div class="settings-tab" id="accountTab">
                        <h3>Account Settings</h3>
                        
                        <div class="settings-form">
                            <div class="form-group">
                                <label>Current Password</label>
                                <input type="password" class="form-input" id="currentPassword">
                            </div>
                            
                            <div class="form-group">
                                <label>New Password</label>
                                <input type="password" class="form-input" id="newPassword">
                            </div>
                            
                            <div class="form-group">
                                <label>Confirm New Password</label>
                                <input type="password" class="form-input" id="confirmPassword">
                            </div>
                            
                            <div class="form-group">
                                <label>Two-Factor Authentication</label>
                                <div class="toggle-switch">
                                    <input type="checkbox" id="twoFactor" checked>
                                    <label for="twoFactor">Enabled</label>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label>Session Timeout (minutes)</label>
                                <input type="number" class="form-input" value="30" id="sessionTimeout">
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Initialize Dashboard Charts
function initializeDashboardCharts() {
    // Performance Chart
    const perfCtx = document.getElementById('performanceChart')?.getContext('2d');
    if (perfCtx) {
        new Chart(perfCtx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Views',
                    data: [1200, 1900, 1500, 2100, 2800, 3200, 2900],
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    tension: 0.4,
                    fill: true
                }, {
                    label: 'Sales',
                    data: [45, 78, 65, 89, 120, 145, 132],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#fff' }
                    }
                },
                scales: {
                    y: {
                        grid: { color: 'rgba(255,255,255,0.1)' },
                        ticks: { color: '#fff' }
                    },
                    x: {
                        grid: { color: 'rgba(255,255,255,0.1)' },
                        ticks: { color: '#fff' }
                    }
                }
            }
        });
    }
    
    // Distribution Chart
    const distCtx = document.getElementById('distributionChart')?.getContext('2d');
    if (distCtx) {
        new Chart(distCtx, {
            type: 'doughnut',
            data: {
                labels: ['Amazon', 'Flipkart', 'Meesho', 'Other'],
                datasets: [{
                    data: [45, 35, 15, 5],
                    backgroundColor: ['#6366f1', '#ec4899', '#f59e0b', '#10b981'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#fff' }
                    }
                }
            }
        });
    }
}

// Initialize Analytics Charts
function initializeAnalyticsCharts() {
    // Sales Chart
    const salesCtx = document.getElementById('salesChart')?.getContext('2d');
    if (salesCtx) {
        new Chart(salesCtx, {
            type: 'bar',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [{
                    label: 'Revenue',
                    data: [45000, 52000, 48000, 58000],
                    backgroundColor: '#6366f1'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#fff' }
                    }
                },
                scales: {
                    y: {
                        grid: { color: 'rgba(255,255,255,0.1)' },
                        ticks: { color: '#fff' }
                    },
                    x: {
                        grid: { color: 'rgba(255,255,255,0.1)' },
                        ticks: { color: '#fff' }
                    }
                }
            }
        });
    }
    
    // Traffic Chart
    const trafficCtx = document.getElementById('trafficChart')?.getContext('2d');
    if (trafficCtx) {
        new Chart(trafficCtx, {
            type: 'pie',
            data: {
                labels: ['Direct', 'Search', 'Social', 'Marketplace'],
                datasets: [{
                    data: [30, 40, 15, 15],
                    backgroundColor: ['#6366f1', '#ec4899', '#f59e0b', '#10b981']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#fff' }
                    }
                }
            }
        });
    }
}

// Initialize Launch Page
function initializeLaunchPage() {
    const uploadArea = document.getElementById('productUploadArea');
    if (uploadArea) {
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#6366f1';
            uploadArea.style.background = 'rgba(99, 102, 241, 0.1)';
        });
        
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.style.borderColor = '';
            uploadArea.style.background = '';
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '';
            uploadArea.style.background = '';
            
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) {
                handleProductFile(file);
            }
        });
    }
}

// Handle Product Upload
function handleProductUpload(input) {
    const file = input.files[0];
    if (file) {
        handleProductFile(file);
    }
}

function handleProductFile(file) {
    if (file.size > 16 * 1024 * 1024) {
        showNotification('File size must be less than 16MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById('previewImage').src = e.target.result;
        document.getElementById('previewSection').style.display = 'block';
        document.getElementById('startLaunchBtn').disabled = false;
        
        // Auto-fill description based on image (simulated)
        document.getElementById('productDescription').value = 
            'Image uploaded successfully. Ready for AI Analysis...';
    };
    reader.readAsDataURL(file);
}

// Analyze Description
function analyzeDescription() {
    const description = document.getElementById('productDescription').value;
    if (!description) {
        showNotification('Please enter a product description', 'error');
        return;
    }
    
    showNotification('Analyzing description...', 'info');
    document.getElementById('startLaunchBtn').disabled = false;
}

// Start Launch Process
async function startLaunch() {
    const fileInput = document.getElementById('productFile');
    const file = fileInput.files ? fileInput.files[0] : null;

    if (!file) {
        showNotification('Please upload an image first', 'error');
        return;
    }

    const btn = document.getElementById('startLaunchBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    showNotification('AI analysis started...', 'info');

    const formData = new FormData();
    formData.append('image', file);
    
    try {
        const response = await fetch('http://localhost:5000/api/vision/analyze', {
            method: 'POST',
            body: formData
        });
        const result = await response.json();
        
        if (result.success) {
            showNotification('Product analysis complete!', 'success');
            console.log('API Result:', result.data);
            
            const descArea = document.getElementById('productDescription');
            if (descArea) {
                const p = result.data.product || {};
                const pricing = result.data.pricing || {};
                
                descArea.value = 'AI Analysis Result:\n\n' + 
                    'Name: ' + (p.name || 'Unknown') + '\n' +
                    'Category: ' + (p.category || 'Unknown') + '\n' +
                    'Suggested Price: ₹' + (pricing.suggested || 'N/A') + '\n' +
                    'Features:\n- ' + (p.features ? p.features.join('\n- ') : 'None detected') + '\n\n' +
                    'Original info cleared.';
            }
        } else {
            showNotification('Analysis failed: ' + result.error, 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Connection error to backend', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-magic"></i> Start AI Analysis';
    }
}

// Initialize Image Studio
function initializeImageStudio() {
    document.querySelectorAll('.style-preset').forEach(preset => {
        preset.addEventListener('click', function() {
            document.querySelectorAll('.style-preset').forEach(p => p.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    const countSlider = document.getElementById('imageCount');
    if (countSlider) {
        countSlider.addEventListener('input', function() {
            document.getElementById('imageCountValue').textContent = this.value;
        });
    }
}

// Initialize Packaging Designer
function initializePackagingDesigner() {
    const inputs = ['boxLength', 'boxWidth', 'boxHeight'];
    inputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', updateBoxPreview);
        }
    });
}

function updateBoxPreview() {
    const length = document.getElementById('boxLength').value;
    const width = document.getElementById('boxWidth').value;
    const height = document.getElementById('boxHeight').value;
    
    // Update 3D box preview (simplified)
    const box = document.querySelector('.box-3d');
    if (box) {
        box.style.transform = `rotateX(60deg) rotateZ(30deg) scale(1)`;
    }
}

// Generate Packaging Template
function generatePackaging() {
    const style = document.getElementById('boxStyle').value;
    const material = document.getElementById('boxMaterial').value;
    
    showNotification(`Generating ${style} packaging template...`, 'info');
    
    setTimeout(() => {
        showNotification('Packaging template generated!', 'success');
    }, 1500);
}

// Download Dieline
function downloadDieline(format) {
    showNotification(`Downloading dieline in ${format.toUpperCase()} format...`, 'info');
}

// Export Report
function exportReport() {
    showNotification('Exporting report...', 'info');
    setTimeout(() => {
        showNotification('Report exported successfully!', 'success');
    }, 1500);
}

// Save Draft
function saveDraft() {
    showNotification('Draft saved successfully!', 'success');
}

// Toggle Category in Compliance
function toggleCategory(categoryId) {
    const content = document.getElementById(`${categoryId}Content`);
    const header = content.previousElementSibling;
    const icon = header.querySelector('i:last-child');
    
    if (content.style.display === 'block') {
        content.style.display = 'none';
        icon.style.transform = 'rotate(0deg)';
    } else {
        content.style.display = 'block';
        icon.style.transform = 'rotate(180deg)';
    }
}

// Run Compliance Check
function runComplianceCheck() {
    showNotification('Running comprehensive compliance check...', 'info');
    setTimeout(() => {
        showNotification('Compliance check complete!', 'success');
    }, 2000);
}

// Update Analytics
function updateAnalytics() {
    const range = document.getElementById('timeRange').value;
    showNotification(`Updating analytics for last ${range} days...`, 'info');
}

// Export Analytics
function exportAnalytics() {
    showNotification('Exporting analytics data...', 'info');
    setTimeout(() => {
        showNotification('Analytics exported successfully!', 'success');
    }, 1500);
}

// Settings Functions
function showSettingsTab(tabId) {
    document.querySelectorAll('.settings-nav-item').forEach(item => {
        item.classList.remove('active');
    });
    event.currentTarget.classList.add('active');
    
    document.querySelectorAll('.settings-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(`${tabId}Tab`).classList.add('active');
}

function saveSettings() {
    showNotification('Settings saved successfully!', 'success');
}

function uploadProfilePic() {
    showNotification('Profile picture upload feature coming soon!', 'info');
}

// Product Actions
function editProduct(id) {
    showNotification(`Editing product #${id}`, 'info');
}

function viewProduct(id) {
    showNotification(`Viewing product #${id}`, 'info');
}

function duplicateProduct(id) {
    showNotification(`Duplicating product #${id}`, 'info');
}

// Image Studio Functions
function generateNewImages() {
    showNotification('Starting image generation...', 'info');
    setTimeout(() => {
        showNotification('Images generated successfully!', 'success');
    }, 2000);
}

function renderImages() {
    const count = document.getElementById('imageCount').value;
    showNotification(`Generating ${count} images...`, 'info');
}

function downloadImage(id) {
    showNotification(`Downloading image #${id}`, 'info');
}

function editImage(id) {
    showNotification(`Editing image #${id}`, 'info');
}

// Pricing Toggle
document.getElementById('pricingToggle')?.addEventListener('change', function() {
    const monthly = !this.checked;
    document.querySelectorAll('.price .amount').forEach(amount => {
        const monthlyPrice = amount.dataset.monthly;
        const yearlyPrice = amount.dataset.yearly;
        amount.textContent = monthly ? monthlyPrice : yearlyPrice;
    });
});

// Contact Sales
function contactSales() {
    showNotification('Redirecting to sales team...', 'info');
    setTimeout(() => {
        window.location.href = 'mailto:sales@launchpadpro.com';
    }, 1000);
}

// Schedule Demo
function scheduleDemo() {
    showNotification('Opening calendar...', 'info');
}

// Show Demo
function showDemo() {
    showNotification('Loading demo video...', 'info');
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    if (sessionStorage.getItem('isLoggedIn') === 'true') {
        document.getElementById('landingPage').style.display = 'none';
        document.getElementById('dashboard').style.display = 'flex';
        document.getElementById('dashboardUserName').textContent = sessionStorage.getItem('userName') || 'John Doe';
        loadPage('dashboard');
    }
    
    // Pre-fill login email if remembered
    const rememberedEmail = localStorage.getItem('userEmail');
    if (rememberedEmail) {
        document.getElementById('loginEmail').value = rememberedEmail;
    }
});

// Export functions for global use
window.showLoginModal = showLoginModal;
window.showRegisterModal = showRegisterModal;
window.closeAuthModal = closeAuthModal;
window.showLogin = showLogin;
window.showRegister = showRegister;
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.logout = logout;
window.loadPage = loadPage;
window.showDemo = showDemo;
window.contactSales = contactSales;
window.scheduleDemo = scheduleDemo;
window.handleProductUpload = handleProductUpload;
window.analyzeDescription = analyzeDescription;
window.startLaunch = startLaunch;
window.saveDraft = saveDraft;
window.exportReport = exportReport;
window.editProduct = editProduct;
window.viewProduct = viewProduct;
window.duplicateProduct = duplicateProduct;
window.generateNewImages = generateNewImages;
window.renderImages = renderImages;
window.downloadImage = downloadImage;
window.editImage = editImage;
window.generatePackaging = generatePackaging;
window.downloadDieline = downloadDieline;
window.exportPackaging = exportPackaging;
window.toggleCategory = toggleCategory;
window.runComplianceCheck = runComplianceCheck;
window.viewDetails = viewProduct;
window.updateAnalytics = updateAnalytics;
window.exportAnalytics = exportAnalytics;
window.showSettingsTab = showSettingsTab;
window.saveSettings = saveSettings;
window.uploadProfilePic = uploadProfilePic;
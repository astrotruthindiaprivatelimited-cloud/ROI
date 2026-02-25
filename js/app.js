/* ===== VC COIN - MAIN APPLICATION JAVASCRIPT ===== */

// ===== GLOBAL STATE =====
const APP = {
  exchangeRate: 2.45,
  adminFee: 5,
  minWithdraw: 500,
  minInvest: 1000,
  vcBalance: 5240.00,
  usdtBalance: 12838.00,
  currentOTP: null,
  otpTimers: {},
  sessionTimer: null,
  currentExchangeType: 'buy',
  priceChart: null,
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
  initHeader();
  initScrollAnimations();
  initBackToTop();
  loadFromStorage();
  updateNavAuth();
});

// ===== LOCAL STORAGE =====
function loadFromStorage() {
  const rate = localStorage.getItem('vc_exchangeRate');
  if (rate) APP.exchangeRate = parseFloat(rate);
  const fee = localStorage.getItem('vc_adminFee');
  if (fee) APP.adminFee = parseFloat(fee);
  const loggedIn = localStorage.getItem('vc_loggedIn');
  if (loggedIn) APP.loggedIn = true;
  const user = localStorage.getItem('vc_user');
  if (user) APP.user = JSON.parse(user);
}

function saveToStorage(key, value) {
  localStorage.setItem('vc_' + key, typeof value === 'object' ? JSON.stringify(value) : value);
}

// ===== HEADER / NAVIGATION =====
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;
  
  let lastScroll = 0;
  window.addEventListener('scroll', function() {
    const currentScroll = window.pageYOffset;
    if (currentScroll > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    lastScroll = currentScroll;
  });
}

function toggleMobileNav() {
  const toggle = document.getElementById('mobileToggle');
  const nav = document.getElementById('mobileNav');
  if (toggle && nav) {
    toggle.classList.toggle('active');
    nav.classList.toggle('show');
    document.body.style.overflow = nav.classList.contains('show') ? 'hidden' : '';
  }
}

function toggleUserDropdown() {
  const dropdown = document.getElementById('userDropdown');
  if (dropdown) {
    dropdown.classList.toggle('show');
    // Close when clicking outside
    setTimeout(() => {
      document.addEventListener('click', function closeDropdown(e) {
        if (!e.target.closest('.nav-user')) {
          dropdown.classList.remove('show');
          document.removeEventListener('click', closeDropdown);
        }
      });
    }, 10);
  }
}

function updateNavAuth() {
  const loggedIn = localStorage.getItem('vc_loggedIn');
  const loginBtn = document.getElementById('loginBtn');
  const signupBtn = document.getElementById('signupBtn');
  const navWallet = document.getElementById('navWallet');
  const navUser = document.getElementById('navUser');
  const mobileLoginBtn = document.getElementById('mobileLoginBtn');
  const mobileSignupBtn = document.getElementById('mobileSignupBtn');
  const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');

  if (loggedIn) {
    if (loginBtn) loginBtn.style.display = 'none';
    if (signupBtn) signupBtn.style.display = 'none';
    if (navWallet) navWallet.style.display = 'flex';
    if (navUser) navUser.style.display = 'flex';
    if (mobileLoginBtn) mobileLoginBtn.style.display = 'none';
    if (mobileSignupBtn) mobileSignupBtn.style.display = 'none';
    if (mobileLogoutBtn) mobileLogoutBtn.style.display = 'flex';
    
    const user = JSON.parse(localStorage.getItem('vc_user') || '{}');
    const initial = document.getElementById('navUserInitial');
    if (initial && user.name) {
      initial.textContent = user.name.charAt(0).toUpperCase();
    }
    const navBal = document.getElementById('navBalance');
    if (navBal) {
      navBal.textContent = APP.vcBalance.toLocaleString('en-US', { minimumFractionDigits: 2 }) + ' VC';
    }
  }
}

function logout() {
  localStorage.removeItem('vc_loggedIn');
  localStorage.removeItem('vc_user');
  showToast('You have been logged out successfully', 'info');
  setTimeout(() => { window.location.href = 'index.html'; }, 1000);
}

// ===== SCROLL ANIMATIONS (Intersection Observer) =====
function initScrollAnimations() {
  const elements = document.querySelectorAll('.animate-on-scroll');
  if (!elements.length) return;

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

  elements.forEach(function(el) { observer.observe(el); });
}

// ===== BACK TO TOP =====
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  window.addEventListener('scroll', function() {
    if (window.pageYOffset > 400) {
      btn.classList.add('show');
    } else {
      btn.classList.remove('show');
    }
  });
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== TOAST NOTIFICATIONS =====
function showToast(message, type) {
  type = type || 'info';
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = {
    success: 'fas fa-check-circle',
    error: 'fas fa-exclamation-circle',
    info: 'fas fa-info-circle',
    warning: 'fas fa-exclamation-triangle'
  };

  const toast = document.createElement('div');
  toast.className = 'toast ' + type;
  toast.innerHTML = 
    '<i class="toast-icon ' + icons[type] + '"></i>' +
    '<span class="toast-message">' + message + '</span>' +
    '<button class="toast-close" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>' +
    '<div class="toast-progress"></div>';

  container.appendChild(toast);
  
  // Trigger animation
  requestAnimationFrame(function() {
    toast.classList.add('show');
  });

  // Auto remove
  setTimeout(function() {
    toast.classList.remove('show');
    setTimeout(function() { toast.remove(); }, 400);
  }, 4000);
}

// ===== PASSWORD TOGGLE =====
function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const icon = btn.querySelector('i');
  if (input.type === 'password') {
    input.type = 'text';
    icon.classList.replace('fa-eye', 'fa-eye-slash');
  } else {
    input.type = 'password';
    icon.classList.replace('fa-eye-slash', 'fa-eye');
  }
}

// ===== PASSWORD STRENGTH CHECKER =====
function checkPasswordStrength(password) {
  const bar = document.getElementById('passwordStrengthBar');
  const text = document.getElementById('passwordStrengthText');
  if (!bar) return;

  let strength = 0;
  if (password.length >= 8) strength++;
  if (password.length >= 12) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;

  const levels = [
    { width: '0%', color: 'transparent', label: 'Use 8+ characters with letters, numbers & symbols' },
    { width: '20%', color: '#ff4757', label: 'Very Weak' },
    { width: '40%', color: '#ffa502', label: 'Weak' },
    { width: '60%', color: '#ffc107', label: 'Fair' },
    { width: '80%', color: '#5EFC8D', label: 'Strong' },
    { width: '100%', color: '#5EFC8D', label: 'Very Strong' }
  ];

  const level = levels[strength];
  bar.style.width = level.width;
  bar.style.background = level.color;
  if (text) {
    text.textContent = level.label;
    text.style.color = level.color;
  }
}

// ===== OTP HANDLING =====
function generateOTP() {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  APP.currentOTP = otp;
  console.log('%c[VC Coin Demo] OTP Generated: ' + otp, 'color: #5EFC8D; font-size: 16px; font-weight: bold;');
  return otp;
}

function handleOTPInput(input) {
  const value = input.value.replace(/[^0-9]/g, '');
  input.value = value;
  if (value && input.nextElementSibling) {
    input.nextElementSibling.focus();
  }
}

function handleOTPKeydown(e, input) {
  if (e.key === 'Backspace' && !input.value && input.previousElementSibling) {
    input.previousElementSibling.focus();
  }
}

function getOTPValue(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return '';
  const inputs = container.querySelectorAll('.otp-input');
  let otp = '';
  inputs.forEach(function(input) { otp += input.value; });
  return otp;
}

function startOTPCountdown(timerId, btnId, duration) {
  duration = duration || 60;
  let remaining = duration;
  const timerEl = document.getElementById(timerId);
  const btnEl = document.getElementById(btnId);
  
  if (btnEl) btnEl.disabled = true;
  
  const interval = setInterval(function() {
    remaining--;
    if (timerEl) timerEl.textContent = remaining;
    if (remaining <= 0) {
      clearInterval(interval);
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.innerHTML = 'Resend OTP';
      }
    }
  }, 1000);
  
  APP.otpTimers[timerId] = interval;
}

// ===== LOGIN PAGE =====
function switchLoginTab(method) {
  const tabs = document.querySelectorAll('.auth-tab');
  tabs.forEach(function(tab) { tab.classList.remove('active'); });
  
  if (method === 'email') {
    tabs[0].classList.add('active');
    document.getElementById('emailLogin').style.display = 'block';
    document.getElementById('mobileLogin').style.display = 'none';
  } else {
    tabs[1].classList.add('active');
    document.getElementById('emailLogin').style.display = 'none';
    document.getElementById('mobileLogin').style.display = 'block';
  }
}

function handleLogin(e) {
  e.preventDefault();
  
  const emailEl = document.getElementById('loginEmail');
  const mobileEl = document.getElementById('loginMobile');
  const passwordEl = document.getElementById('loginPassword');
  const isEmailMode = document.getElementById('emailLogin').style.display !== 'none';
  
  let valid = true;

  // Validate email or mobile
  if (isEmailMode) {
    if (!emailEl.value || !isValidEmail(emailEl.value)) {
      showFieldError('loginEmailError', emailEl);
      valid = false;
    } else {
      clearFieldError('loginEmailError', emailEl);
    }
  } else {
    if (!mobileEl.value || mobileEl.value.length < 10) {
      showFieldError('loginMobileError', mobileEl);
      valid = false;
    } else {
      clearFieldError('loginMobileError', mobileEl);
    }
  }

  // Validate password
  if (!passwordEl.value) {
    showFieldError('loginPasswordError', passwordEl);
    valid = false;
  } else {
    clearFieldError('loginPasswordError', passwordEl);
  }

  if (!valid) return;

  // Simulate login
  const btn = document.getElementById('loginSubmitBtn');
  btn.innerHTML = '<div class="spinner"></div> Signing in...';
  btn.disabled = true;

  setTimeout(function() {
    const userName = isEmailMode ? emailEl.value.split('@')[0] : 'User';
    localStorage.setItem('vc_loggedIn', 'true');
    localStorage.setItem('vc_user', JSON.stringify({ name: userName, email: emailEl.value || '', mobile: mobileEl.value || '' }));
    showToast('Login successful! Welcome back, ' + userName, 'success');
    setTimeout(function() { window.location.href = 'dashboard.html'; }, 1200);
  }, 1500);
}

function loginWithOTP() {
  const emailEl = document.getElementById('loginEmail');
  const mobileEl = document.getElementById('loginMobile');
  const isEmailMode = document.getElementById('emailLogin').style.display !== 'none';
  
  const contact = isEmailMode ? emailEl.value : mobileEl.value;
  if (!contact) {
    showToast('Please enter your ' + (isEmailMode ? 'email' : 'mobile number') + ' first', 'warning');
    return;
  }

  generateOTP();
  showToast('OTP sent to ' + contact + '. Check console for demo OTP.', 'info');

  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('otpLoginBtn').style.display = 'none';
  document.getElementById('otpSection').style.display = 'block';
  
  startOTPCountdown('resendTimer', 'resendOTPBtn');
}

function verifyLoginOTP() {
  const otp = getOTPValue('otpInputs');
  if (otp.length !== 6) {
    showToast('Please enter the complete 6-digit OTP', 'warning');
    return;
  }
  if (otp !== APP.currentOTP) {
    showToast('Invalid OTP. Please try again. (Check console for correct OTP)', 'error');
    return;
  }

  localStorage.setItem('vc_loggedIn', 'true');
  localStorage.setItem('vc_user', JSON.stringify({ name: 'User', email: '' }));
  showToast('OTP verified! Login successful', 'success');
  setTimeout(function() { window.location.href = 'dashboard.html'; }, 1200);
}

function resendOTP() {
  generateOTP();
  showToast('New OTP sent. Check console.', 'info');
  startOTPCountdown('resendTimer', 'resendOTPBtn');
}

// ===== SIGNUP PAGE =====
function signupNext(step, e) {
  if (e) e.preventDefault();
  
  if (step === 1) {
    const name = document.getElementById('signupName');
    const email = document.getElementById('signupEmail');
    const mobile = document.getElementById('signupMobile');
    let valid = true;

    if (!name.value.trim() || name.value.trim().length < 2) {
      showFieldError('signupNameError', name);
      valid = false;
    } else { clearFieldError('signupNameError', name); }

    if (!isValidEmail(email.value)) {
      showFieldError('signupEmailError', email);
      valid = false;
    } else { clearFieldError('signupEmailError', email); }

    if (!mobile.value || mobile.value.replace(/\D/g, '').length < 10) {
      showFieldError('signupMobileError', mobile);
      valid = false;
    } else { clearFieldError('signupMobileError', mobile); }

    if (!valid) return;

    document.getElementById('signupStep1').style.display = 'none';
    document.getElementById('signupStep2').style.display = 'block';
    updateStepWizard('signupSteps', 2);
  }
  
  if (step === 2) {
    const password = document.getElementById('signupPassword');
    const confirm = document.getElementById('signupConfirmPassword');
    const terms = document.getElementById('agreeTerms');
    let valid = true;

    if (!password.value || password.value.length < 8) {
      showFieldError('signupPasswordError', password);
      valid = false;
    } else { clearFieldError('signupPasswordError', password); }

    if (password.value !== confirm.value) {
      showFieldError('signupConfirmError', confirm);
      valid = false;
    } else { clearFieldError('signupConfirmError', confirm); }

    if (!terms.checked) {
      showFieldError('agreeTermsError');
      valid = false;
    } else { clearFieldError('agreeTermsError'); }

    if (!valid) return;

    // Show OTP step
    const email = document.getElementById('signupEmail').value;
    document.getElementById('verifyEmailDisplay').textContent = email;
    document.getElementById('signupStep2').style.display = 'none';
    document.getElementById('signupStep3').style.display = 'block';
    updateStepWizard('signupSteps', 3);
    
    generateOTP();
    showToast('Verification code sent to ' + email + '. Check console for demo OTP.', 'info');
    startOTPCountdown('signupResendTimer', 'signupResendBtn');
  }
}

function signupBack(step) {
  if (step === 2) {
    document.getElementById('signupStep2').style.display = 'none';
    document.getElementById('signupStep1').style.display = 'block';
    updateStepWizard('signupSteps', 1);
  }
}

function verifySignupOTP() {
  const otp = getOTPValue('signupOTPInputs');
  if (otp.length !== 6) {
    showToast('Please enter the complete 6-digit OTP', 'warning');
    return;
  }
  if (otp !== APP.currentOTP) {
    showToast('Invalid OTP. Check console for the correct code.', 'error');
    return;
  }

  // Success!
  const name = document.getElementById('signupName').value;
  const email = document.getElementById('signupEmail').value;
  const mobile = document.getElementById('signupMobile').value;
  
  localStorage.setItem('vc_loggedIn', 'true');
  localStorage.setItem('vc_user', JSON.stringify({ name: name, email: email, mobile: mobile }));
  
  document.getElementById('signupStep3').style.display = 'none';
  document.getElementById('signupSuccess').style.display = 'block';
  document.getElementById('signupFooter').style.display = 'none';
  document.querySelector('.step-wizard').style.display = 'none';
  
  showToast('Account created successfully! Welcome, ' + name, 'success');
}

function resendSignupOTP() {
  generateOTP();
  showToast('New verification code sent. Check console.', 'info');
  startOTPCountdown('signupResendTimer', 'signupResendBtn');
}

function updateStepWizard(wizardId, activeStep) {
  const wizard = document.getElementById(wizardId);
  if (!wizard) return;
  const items = wizard.querySelectorAll('.step-item');
  const lines = wizard.querySelectorAll('.step-line');
  
  items.forEach(function(item, i) {
    item.classList.remove('active', 'completed');
    if (i + 1 < activeStep) item.classList.add('completed');
    if (i + 1 === activeStep) item.classList.add('active');
  });
  lines.forEach(function(line, i) {
    line.classList.toggle('completed', i + 1 < activeStep);
  });
}

// ===== FORGOT PASSWORD =====
function switchResetTab(method) {
  const tabs = document.querySelectorAll('.auth-tab');
  tabs.forEach(function(tab) { tab.classList.remove('active'); });
  
  if (method === 'email') {
    tabs[0].classList.add('active');
    document.getElementById('resetEmailGroup').style.display = 'block';
    document.getElementById('resetMobileGroup').style.display = 'none';
  } else {
    tabs[1].classList.add('active');
    document.getElementById('resetEmailGroup').style.display = 'none';
    document.getElementById('resetMobileGroup').style.display = 'block';
  }
}

function sendResetOTP() {
  const emailEl = document.getElementById('resetEmail');
  const mobileEl = document.getElementById('resetMobile');
  const isEmail = document.getElementById('resetEmailGroup').style.display !== 'none';
  
  const contact = isEmail ? emailEl.value : mobileEl.value;
  
  if (isEmail && !isValidEmail(contact)) {
    showFieldError('resetEmailError', emailEl);
    return;
  }
  if (!isEmail && (!contact || contact.length < 10)) {
    showFieldError('resetMobileError', mobileEl);
    return;
  }

  generateOTP();
  document.getElementById('resetContactDisplay').textContent = contact;
  
  document.getElementById('resetStep1').style.display = 'none';
  document.getElementById('resetStep2').style.display = 'block';
  updateStepWizard('resetSteps', 2);
  
  showToast('OTP sent to ' + contact + '. Check console for demo OTP.', 'info');
  startOTPCountdown('resetResendTimer', 'resetResendBtn');
}

function verifyResetOTP() {
  const otp = getOTPValue('resetOTPInputs');
  if (otp.length !== 6) {
    showToast('Please enter the complete 6-digit OTP', 'warning');
    return;
  }
  if (otp !== APP.currentOTP) {
    showToast('Invalid OTP. Check console for the correct code.', 'error');
    return;
  }

  document.getElementById('resetStep2').style.display = 'none';
  document.getElementById('resetStep3').style.display = 'block';
  updateStepWizard('resetSteps', 3);
  showToast('OTP verified successfully!', 'success');
}

function resendResetOTP() {
  generateOTP();
  showToast('New OTP sent. Check console.', 'info');
  startOTPCountdown('resetResendTimer', 'resetResendBtn');
}

function resetPassword() {
  const newPass = document.getElementById('resetNewPassword');
  const confirmPass = document.getElementById('resetConfirmPassword');

  if (!newPass.value || newPass.value.length < 8) {
    showToast('Password must be at least 8 characters', 'error');
    return;
  }
  if (newPass.value !== confirmPass.value) {
    showFieldError('resetConfirmError', confirmPass);
    return;
  }

  document.getElementById('resetStep3').style.display = 'none';
  document.getElementById('resetSuccess').style.display = 'block';
  document.querySelector('.step-wizard').style.display = 'none';
  
  showToast('Password reset successfully!', 'success');
}

// ===== EXCHANGE PAGE =====
function switchExchange(type) {
  APP.currentExchangeType = type;
  const buyToggle = document.getElementById('buyToggle');
  const sellToggle = document.getElementById('sellToggle');
  const buyCard = document.getElementById('buyCard');
  const sellCard = document.getElementById('sellCard');

  if (type === 'buy') {
    buyToggle.classList.add('active');
    sellToggle.classList.remove('active');
    buyCard.style.display = 'block';
    sellCard.style.display = 'none';
  } else {
    buyToggle.classList.remove('active');
    sellToggle.classList.add('active');
    buyCard.style.display = 'none';
    sellCard.style.display = 'block';
  }
}

function calculateBuy() {
  const amount = parseFloat(document.getElementById('buyAmount').value);
  const result = document.getElementById('buyResult');
  const btn = document.getElementById('buyBtn');
  
  if (!amount || amount <= 0) {
    result.style.display = 'none';
    btn.disabled = true;
    return;
  }

  const fee = amount * (APP.adminFee / 100);
  const net = amount - fee;
  const vcReceived = net / APP.exchangeRate;

  document.getElementById('buyUSDT').textContent = '$' + amount.toFixed(2);
  document.getElementById('buyRate').textContent = APP.exchangeRate.toFixed(2);
  document.getElementById('buyFee').textContent = '-$' + fee.toFixed(2);
  document.getElementById('buyReceive').textContent = vcReceived.toFixed(2) + ' VC';
  
  result.style.display = 'block';
  btn.disabled = false;
}

function calculateSell() {
  const amount = parseFloat(document.getElementById('sellAmount').value);
  const result = document.getElementById('sellResult');
  const btn = document.getElementById('sellBtn');
  
  if (!amount || amount <= 0 || amount > APP.vcBalance) {
    result.style.display = 'none';
    btn.disabled = true;
    if (amount > APP.vcBalance) {
      showFieldError('sellAmountError', document.getElementById('sellAmount'));
    }
    return;
  }
  clearFieldError('sellAmountError', document.getElementById('sellAmount'));

  const gross = amount * APP.exchangeRate;
  const fee = gross * (APP.adminFee / 100);
  const net = gross - fee;

  document.getElementById('sellVC').textContent = amount.toFixed(2) + ' VC';
  document.getElementById('sellRate').textContent = APP.exchangeRate.toFixed(2);
  document.getElementById('sellFee').textContent = '-$' + fee.toFixed(2);
  document.getElementById('sellReceive').textContent = '$' + net.toFixed(2) + ' USDT';
  
  result.style.display = 'block';
  btn.disabled = false;
}

function confirmExchange(type) {
  const modal = document.getElementById('exchangeModal');
  const content = document.getElementById('modalContent');
  const title = document.getElementById('modalTitle');
  
  if (type === 'buy') {
    const amount = parseFloat(document.getElementById('buyAmount').value);
    const fee = amount * (APP.adminFee / 100);
    const net = amount - fee;
    const vcReceived = net / APP.exchangeRate;
    
    title.textContent = 'Confirm Purchase';
    content.innerHTML = 
      '<div style="text-align:center; margin-bottom:16px;">' +
      '<div style="width:50px;height:50px;border-radius:50%;background:rgba(94,252,141,0.12);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;">' +
      '<i class="fas fa-shopping-cart" style="color:var(--green);font-size:1.2rem;"></i></div>' +
      '<p style="font-size: 0.95rem;">You are about to purchase</p>' +
      '<p style="font-size: 1.5rem; font-weight: 800; color: var(--green); margin: 8px 0;">' + vcReceived.toFixed(2) + ' VC</p>' +
      '<p style="font-size: 0.9rem; color: var(--text-muted);">for $' + amount.toFixed(2) + ' USDT (incl. ' + APP.adminFee + '% fee)</p></div>';
  } else {
    const amount = parseFloat(document.getElementById('sellAmount').value);
    const gross = amount * APP.exchangeRate;
    const fee = gross * (APP.adminFee / 100);
    const net = gross - fee;
    
    title.textContent = 'Confirm Sale';
    content.innerHTML = 
      '<div style="text-align:center; margin-bottom:16px;">' +
      '<div style="width:50px;height:50px;border-radius:50%;background:rgba(255,71,87,0.12);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;">' +
      '<i class="fas fa-hand-holding-usd" style="color:#ff4757;font-size:1.2rem;"></i></div>' +
      '<p style="font-size: 0.95rem;">You are about to sell</p>' +
      '<p style="font-size: 1.5rem; font-weight: 800; color: #ff4757; margin: 8px 0;">' + amount.toFixed(2) + ' VC</p>' +
      '<p style="font-size: 0.9rem; color: var(--text-muted);">for $' + net.toFixed(2) + ' USDT (after ' + APP.adminFee + '% fee)</p></div>';
  }
  
  openModal('exchangeModal');
}

function executeExchange() {
  closeModal('exchangeModal');
  
  // Simulate processing
  const type = APP.currentExchangeType;
  const successModal = document.getElementById('successModal');
  const successTitle = document.getElementById('successTitle');
  const successMsg = document.getElementById('successMessage');
  
  if (type === 'buy') {
    const amount = parseFloat(document.getElementById('buyAmount').value);
    const fee = amount * (APP.adminFee / 100);
    const vcReceived = (amount - fee) / APP.exchangeRate;
    successTitle.textContent = 'Purchase Successful!';
    successMsg.textContent = 'You have successfully purchased ' + vcReceived.toFixed(2) + ' VC for $' + amount.toFixed(2) + ' USDT.';
    APP.vcBalance += vcReceived;
    document.getElementById('buyAmount').value = '';
    document.getElementById('buyResult').style.display = 'none';
    document.getElementById('buyBtn').disabled = true;
  } else {
    const amount = parseFloat(document.getElementById('sellAmount').value);
    const gross = amount * APP.exchangeRate;
    const fee = gross * (APP.adminFee / 100);
    const net = gross - fee;
    successTitle.textContent = 'Sale Successful!';
    successMsg.textContent = 'You have sold ' + amount.toFixed(2) + ' VC for $' + net.toFixed(2) + ' USDT.';
    APP.vcBalance -= amount;
    APP.usdtBalance += net;
    document.getElementById('sellAmount').value = '';
    document.getElementById('sellResult').style.display = 'none';
    document.getElementById('sellBtn').disabled = true;
  }
  
  setTimeout(function() {
    openModal('successModal');
    showToast('Transaction completed successfully!', 'success');
  }, 500);
}

// ===== CONVERSION PAGE =====
function calculateConversion() {
  const amount = parseFloat(document.getElementById('convertAmount').value);
  const result = document.getElementById('convertResult');
  const btn = document.getElementById('convertBtn');
  
  if (!amount || amount <= 0 || amount > APP.vcBalance) {
    result.style.display = 'none';
    btn.disabled = true;
    if (amount > APP.vcBalance) {
      showFieldError('convertAmountError', document.getElementById('convertAmount'));
    }
    return;
  }
  clearFieldError('convertAmountError', document.getElementById('convertAmount'));

  const gross = amount * APP.exchangeRate;
  const fee = gross * (APP.adminFee / 100);
  const net = gross - fee;

  document.getElementById('convertVC').textContent = amount.toFixed(2) + ' VC';
  document.getElementById('convertRateDisplay').textContent = APP.exchangeRate.toFixed(2);
  document.getElementById('convertGross').textContent = '$' + gross.toFixed(2);
  document.getElementById('convertFee').textContent = '-$' + fee.toFixed(2);
  document.getElementById('convertReceive').textContent = '$' + net.toFixed(2);
  
  result.style.display = 'block';
  btn.disabled = false;
}

function confirmConversion() {
  const amount = parseFloat(document.getElementById('convertAmount').value);
  const gross = amount * APP.exchangeRate;
  const fee = gross * (APP.adminFee / 100);
  const net = gross - fee;

  const content = document.getElementById('convertModalContent');
  content.innerHTML = 
    '<div style="text-align:center;">' +
    '<p style="font-size: 0.95rem; margin-bottom: 16px;">Please confirm your conversion details:</p>' +
    '<div style="background:rgba(0,0,0,0.15); border-radius: 10px; padding: 16px; text-align: left;">' +
    '<div style="display:flex;justify-content:space-between;padding:8px 0;font-size:0.9rem;"><span style="color:var(--text-muted);">Converting</span><span style="font-weight:600;">' + amount.toFixed(2) + ' VC</span></div>' +
    '<div style="display:flex;justify-content:space-between;padding:8px 0;font-size:0.9rem;"><span style="color:var(--text-muted);">Rate</span><span>1 VC = $' + APP.exchangeRate.toFixed(2) + '</span></div>' +
    '<div style="display:flex;justify-content:space-between;padding:8px 0;font-size:0.9rem;"><span style="color:var(--text-muted);">Fee (' + APP.adminFee + '%)</span><span style="color:#ff4757;">-$' + fee.toFixed(2) + '</span></div>' +
    '<div style="display:flex;justify-content:space-between;padding:12px 0 4px;font-size:1rem;font-weight:700;border-top:1px solid var(--border-glass);margin-top:4px;"><span>You Receive</span><span class="text-cyan">$' + net.toFixed(2) + ' USDT</span></div>' +
    '</div></div>';

  openModal('convertModal');
}

function executeConversion() {
  closeModal('convertModal');
  
  const amount = parseFloat(document.getElementById('convertAmount').value);
  const gross = amount * APP.exchangeRate;
  const fee = gross * (APP.adminFee / 100);
  const net = gross - fee;
  
  APP.vcBalance -= amount;
  APP.usdtBalance += net;
  
  document.getElementById('convertSuccessMsg').textContent = 
    'Successfully converted ' + amount.toFixed(2) + ' VC to $' + net.toFixed(2) + ' USDT.';
  
  document.getElementById('convertAmount').value = '';
  document.getElementById('convertResult').style.display = 'none';
  document.getElementById('convertBtn').disabled = true;
  
  setTimeout(function() {
    openModal('convertSuccessModal');
    showToast('Conversion completed successfully!', 'success');
  }, 500);
}

// ===== WITHDRAWAL PAGE =====
function calculateWithdrawal() {
  const amount = parseFloat(document.getElementById('withdrawAmount').value);
  const result = document.getElementById('withdrawResult');
  const btn = document.getElementById('withdrawBtn');
  
  if (!amount || amount < APP.minWithdraw || amount > APP.vcBalance) {
    result.style.display = 'none';
    btn.disabled = true;
    if (amount && (amount < APP.minWithdraw || amount > APP.vcBalance)) {
      showFieldError('withdrawAmountError', document.getElementById('withdrawAmount'));
    }
    return;
  }
  clearFieldError('withdrawAmountError', document.getElementById('withdrawAmount'));

  const gross = amount * APP.exchangeRate;
  const fee = gross * (APP.adminFee / 100);
  const net = gross - fee;

  document.getElementById('withdrawVC').textContent = amount.toFixed(2) + ' VC';
  document.getElementById('withdrawRate').textContent = APP.exchangeRate.toFixed(2);
  document.getElementById('withdrawGross').textContent = '$' + gross.toFixed(2);
  document.getElementById('withdrawFee').textContent = '-$' + fee.toFixed(2);
  document.getElementById('withdrawReceive').textContent = '$' + net.toFixed(2) + ' USDT';
  
  result.style.display = 'block';
  btn.disabled = false;
}

function submitWithdrawal(e) {
  e.preventDefault();
  
  const amount = parseFloat(document.getElementById('withdrawAmount').value);
  const address = document.getElementById('withdrawAddress').value;
  let valid = true;
  
  if (!amount || amount < APP.minWithdraw || amount > APP.vcBalance) {
    showFieldError('withdrawAmountError', document.getElementById('withdrawAmount'));
    valid = false;
  }
  
  if (!address || address.length < 20) {
    showFieldError('withdrawAddressError', document.getElementById('withdrawAddress'));
    valid = false;
  } else {
    clearFieldError('withdrawAddressError', document.getElementById('withdrawAddress'));
  }
  
  if (!valid) return;
  
  const gross = amount * APP.exchangeRate;
  const fee = gross * (APP.adminFee / 100);
  const net = gross - fee;

  const content = document.getElementById('withdrawModalContent');
  content.innerHTML = 
    '<div style="background:rgba(0,0,0,0.15); border-radius: 10px; padding: 16px;">' +
    '<div style="display:flex;justify-content:space-between;padding:8px 0;font-size:0.9rem;"><span style="color:var(--text-muted);">Amount</span><span style="font-weight:600;">' + amount.toFixed(2) + ' VC</span></div>' +
    '<div style="display:flex;justify-content:space-between;padding:8px 0;font-size:0.9rem;"><span style="color:var(--text-muted);">Fee (' + APP.adminFee + '%)</span><span style="color:#ff4757;">-$' + fee.toFixed(2) + '</span></div>' +
    '<div style="display:flex;justify-content:space-between;padding:8px 0;font-size:0.9rem;"><span style="color:var(--text-muted);">Net USDT</span><span style="color:var(--green);font-weight:700;">$' + net.toFixed(2) + '</span></div>' +
    '<div style="display:flex;justify-content:space-between;padding:8px 0;font-size:0.85rem;word-break:break-all;"><span style="color:var(--text-muted);">To Wallet</span><span style="font-family:monospace;">' + address.substring(0, 8) + '...' + address.substring(address.length - 6) + '</span></div>' +
    '</div>' +
    '<p style="margin-top: 12px; font-size: 0.85rem; color: var(--text-muted); text-align: center;"><i class="fas fa-info-circle"></i> Withdrawal requires admin approval (24-48 hours)</p>';

  openModal('withdrawModal');
}

function executeWithdrawal() {
  closeModal('withdrawModal');
  
  const amount = parseFloat(document.getElementById('withdrawAmount').value);
  APP.vcBalance -= amount;
  
  document.getElementById('withdrawAmount').value = '';
  document.getElementById('withdrawAddress').value = '';
  document.getElementById('withdrawResult').style.display = 'none';
  document.getElementById('withdrawBtn').disabled = true;
  
  setTimeout(function() {
    openModal('withdrawSuccessModal');
    showToast('Withdrawal request submitted! Pending admin approval.', 'success');
  }, 500);
}

// ===== MODALS =====
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.remove('show');
    document.body.style.overflow = '';
  }
}

// Close modal on overlay click
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('modal-overlay') && e.target.classList.contains('show')) {
    e.target.classList.remove('show');
    document.body.style.overflow = '';
  }
});

// ===== ACCORDION =====
function toggleAccordion(header) {
  const item = header.parentElement;
  const body = item.querySelector('.accordion-body');
  const isOpen = item.classList.contains('open');
  
  // Close all
  document.querySelectorAll('.accordion-item').forEach(function(el) {
    el.classList.remove('open');
    el.querySelector('.accordion-body').style.maxHeight = '0';
  });
  
  if (!isOpen) {
    item.classList.add('open');
    body.style.maxHeight = body.scrollHeight + 'px';
  }
}

// ===== TRANSACTION FILTERS =====
function filterTransactions(type, btn) {
  // Update active filter
  document.querySelectorAll('.table-filter').forEach(function(f) { f.classList.remove('active'); });
  btn.classList.add('active');
  
  const rows = document.querySelectorAll('#transactionsBody tr');
  rows.forEach(function(row) {
    if (type === 'all') {
      row.style.display = '';
    } else {
      row.style.display = row.getAttribute('data-type') === type ? '' : 'none';
    }
  });
}

// ===== COPY REFERRAL LINK =====
function copyReferralLink() {
  const input = document.getElementById('referralLink');
  if (!input) return;
  input.select();
  input.setSelectionRange(0, 99999);
  
  navigator.clipboard.writeText(input.value).then(function() {
    showToast('Referral link copied to clipboard!', 'success');
  }).catch(function() {
    // Fallback
    document.execCommand('copy');
    showToast('Referral link copied!', 'success');
  });
}

// ===== CHARTS =====
function initPriceChart() {
  const canvas = document.getElementById('priceChart');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 250);
  gradient.addColorStop(0, 'rgba(94, 252, 141, 0.3)');
  gradient.addColorStop(1, 'rgba(94, 252, 141, 0.0)');

  const data = generateChartData(24);
  
  APP.priceChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.labels,
      datasets: [{
        label: 'VC/USDT',
        data: data.prices,
        borderColor: '#5EFC8D',
        backgroundColor: gradient,
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: '#5EFC8D',
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 2,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(74, 62, 79, 0.95)',
          titleColor: '#8EF9F3',
          bodyColor: '#fff',
          borderColor: 'rgba(255,255,255,0.1)',
          borderWidth: 1,
          cornerRadius: 8,
          padding: 12,
          callbacks: {
            label: function(context) {
              return '$' + context.raw.toFixed(4);
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
          ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 11 }, maxTicksLimit: 8 }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
          ticks: {
            color: 'rgba(255,255,255,0.4)',
            font: { size: 11 },
            callback: function(v) { return '$' + v.toFixed(2); }
          }
        }
      },
      interaction: { intersect: false, mode: 'index' }
    }
  });
}

function generateChartData(points) {
  const labels = [];
  const prices = [];
  let price = APP.exchangeRate - 0.3;
  
  for (let i = 0; i < points; i++) {
    const hour = (24 - points + i) % 24;
    labels.push(hour.toString().padStart(2, '0') + ':00');
    price += (Math.random() - 0.45) * 0.05;
    price = Math.max(1.5, Math.min(3.5, price));
    prices.push(parseFloat(price.toFixed(4)));
  }
  
  return { labels: labels, prices: prices };
}

function updateChart(period) {
  document.querySelectorAll('.chart-tab').forEach(function(tab) { tab.classList.remove('active'); });
  event.target.classList.add('active');
  
  if (!APP.priceChart) return;
  
  const points = { '1h': 12, '24h': 24, '7d': 28, '30d': 30 };
  const data = generateChartData(points[period] || 24);
  
  APP.priceChart.data.labels = data.labels;
  APP.priceChart.data.datasets[0].data = data.prices;
  APP.priceChart.update('active');
}

function initAdminCharts() {
  // Revenue Chart
  const revenueCanvas = document.getElementById('adminRevenueChart');
  if (revenueCanvas) {
    const ctx = revenueCanvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 220);
    gradient.addColorStop(0, 'rgba(94, 252, 141, 0.3)');
    gradient.addColorStop(1, 'rgba(94, 252, 141, 0.0)');

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Revenue ($)',
          data: [18500, 24200, 31800, 28500, 35600, 42100],
          backgroundColor: ['rgba(94,252,141,0.6)', 'rgba(142,249,243,0.6)', 'rgba(132,119,209,0.6)', 'rgba(147,190,224,0.6)', 'rgba(94,252,141,0.6)', 'rgba(142,249,243,0.6)'],
          borderRadius: 6,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.4)' } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(255,255,255,0.4)', callback: function(v) { return '$' + (v / 1000) + 'k'; } } }
        }
      }
    });
  }

  // User Growth Chart
  const userCanvas = document.getElementById('adminUserChart');
  if (userCanvas) {
    const ctx2 = userCanvas.getContext('2d');
    const gradient2 = ctx2.createLinearGradient(0, 0, 0, 220);
    gradient2.addColorStop(0, 'rgba(142, 249, 243, 0.3)');
    gradient2.addColorStop(1, 'rgba(142, 249, 243, 0.0)');

    new Chart(ctx2, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Users',
          data: [2400, 4500, 6800, 9200, 12100, 15280],
          borderColor: '#8EF9F3',
          backgroundColor: gradient2,
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: '#8EF9F3',
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.4)' } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(255,255,255,0.4)', callback: function(v) { return (v / 1000) + 'k'; } } }
        }
      }
    });
  }
}

// ===== LIVE FEED (Home Page) =====
function generateLiveFeed(containerId, type) {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  const names = ['Alex T.', 'Sarah M.', 'Mike R.', 'Lisa K.', 'James P.', 'Emma W.', 'David L.', 'Nina S.', 'Chris B.', 'Anna G.', 'Tom H.', 'Julia F.'];
  const amounts = [500, 1000, 1500, 2000, 2500, 3000, 750, 1200, 800, 4000, 5000, 600];
  const times = ['2 min ago', '5 min ago', '8 min ago', '12 min ago', '18 min ago', '25 min ago', '32 min ago', '45 min ago'];
  
  let html = '';
  for (let i = 0; i < 8; i++) {
    const name = names[Math.floor(Math.random() * names.length)];
    const amount = amounts[Math.floor(Math.random() * amounts.length)];
    const time = times[i];
    const initial = name.charAt(0);
    
    if (type === 'invest') {
      html += '<div class="feed-item">' +
        '<div class="feed-avatar">' + initial + '</div>' +
        '<div class="feed-info"><div class="feed-text"><strong>' + name + '</strong> invested</div>' +
        '<div class="feed-time">' + time + '</div></div>' +
        '<div class="feed-amount positive">+' + amount.toLocaleString() + ' VC</div></div>';
    } else {
      html += '<div class="feed-item">' +
        '<div class="feed-avatar" style="background: linear-gradient(135deg, var(--cyan), var(--blue));">' + initial + '</div>' +
        '<div class="feed-info"><div class="feed-text"><strong>' + name + '</strong> withdrew</div>' +
        '<div class="feed-time">' + time + '</div></div>' +
        '<div class="feed-amount positive">$' + (amount * APP.exchangeRate * 0.95).toLocaleString(undefined, {maximumFractionDigits: 0}) + '</div></div>';
    }
  }
  
  container.innerHTML = html;
}

// ===== COUNTER ANIMATION =====
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  counters.forEach(function(counter) {
    const target = parseInt(counter.getAttribute('data-count'));
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;
    
    const interval = setInterval(function() {
      current += step;
      if (current >= target) {
        current = target;
        clearInterval(interval);
      }
      
      if (target >= 1000000) {
        counter.textContent = (current / 1000000).toFixed(1) + 'M';
      } else if (target >= 1000) {
        counter.textContent = Math.floor(current).toLocaleString();
      } else {
        counter.textContent = Math.floor(current);
      }
    }, 16);
  });
}

// ===== SESSION TIMEOUT =====
function showSessionWarning() {
  const warning = document.getElementById('sessionWarning');
  if (!warning) return;
  warning.classList.add('show');
  
  let remaining = 300; // 5 minutes
  APP.sessionTimer = setInterval(function() {
    remaining--;
    const min = Math.floor(remaining / 60);
    const sec = remaining % 60;
    const timerEl = document.getElementById('sessionTimer');
    if (timerEl) timerEl.textContent = min + ':' + sec.toString().padStart(2, '0');
    
    if (remaining <= 0) {
      clearInterval(APP.sessionTimer);
      logout();
    }
  }, 1000);
}

function extendSession() {
  if (APP.sessionTimer) clearInterval(APP.sessionTimer);
  dismissSessionWarning();
  showToast('Session extended by 30 minutes', 'success');
}

function dismissSessionWarning() {
  const warning = document.getElementById('sessionWarning');
  if (warning) warning.classList.remove('show');
  if (APP.sessionTimer) clearInterval(APP.sessionTimer);
}

// ===== ADMIN CONTROLS =====
function updateAdminRate() {
  const rate = parseFloat(document.getElementById('adminRate').value);
  if (rate > 0) APP.exchangeRate = rate;
}

function saveAdminRate() {
  const rate = parseFloat(document.getElementById('adminRate').value);
  if (rate > 0) {
    APP.exchangeRate = rate;
    saveToStorage('exchangeRate', rate);
    showToast('Exchange rate updated to $' + rate.toFixed(2), 'success');
  }
}

function updateFeeDisplay() {
  const slider = document.getElementById('adminFeeSlider');
  const display = document.getElementById('adminFeeDisplay');
  if (slider && display) {
    display.textContent = slider.value + '%';
  }
}

function saveAdminFee() {
  const fee = parseFloat(document.getElementById('adminFeeSlider').value);
  APP.adminFee = fee;
  saveToStorage('adminFee', fee);
  showToast('Admin fee updated to ' + fee + '%', 'success');
}

function saveMinWithdraw() {
  const val = parseInt(document.getElementById('adminMinWithdraw').value);
  if (val > 0) {
    APP.minWithdraw = val;
    showToast('Minimum withdrawal updated to ' + val + ' VC', 'success');
  }
}

function saveMinInvest() {
  const val = parseInt(document.getElementById('adminMinInvest').value);
  if (val > 0) {
    APP.minInvest = val;
    showToast('Minimum investment updated to ' + val + ' VC', 'success');
  }
}

// ===== NEWSLETTER =====
function subscribeNewsletter() {
  const email = document.getElementById('newsletterEmail');
  if (!email || !isValidEmail(email.value)) {
    showToast('Please enter a valid email address', 'warning');
    return;
  }
  showToast('Successfully subscribed to our newsletter!', 'success');
  email.value = '';
}

// ===== FORM HELPERS =====
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showFieldError(errorId, input) {
  const errorEl = document.getElementById(errorId);
  if (errorEl) errorEl.classList.add('show');
  if (input) input.classList.add('error');
}

function clearFieldError(errorId, input) {
  const errorEl = document.getElementById(errorId);
  if (errorEl) errorEl.classList.remove('show');
  if (input) input.classList.remove('error');
}

// Clear errors on input
document.addEventListener('input', function(e) {
  if (e.target.classList.contains('form-input') && e.target.classList.contains('error')) {
    e.target.classList.remove('error');
    const errorEl = e.target.closest('.form-group');
    if (errorEl) {
      const errMsg = errorEl.querySelector('.form-error');
      if (errMsg) errMsg.classList.remove('show');
    }
  }
});

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', function(e) {
  // Escape to close modals
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.show').forEach(function(modal) {
      modal.classList.remove('show');
    });
    document.body.style.overflow = '';
    
    // Close mobile nav
    const mobileNav = document.getElementById('mobileNav');
    const toggle = document.getElementById('mobileToggle');
    if (mobileNav && mobileNav.classList.contains('show')) {
      mobileNav.classList.remove('show');
      if (toggle) toggle.classList.remove('active');
      document.body.style.overflow = '';
    }
  }
});

// ===== PRICE TICKER SIMULATION =====
(function simulatePriceTicker() {
  setInterval(function() {
    const tickerPrice = document.getElementById('tickerPrice');
    const tickerChange = document.getElementById('tickerChange');
    if (!tickerPrice) return;
    
    const fluctuation = (Math.random() - 0.48) * 0.03;
    APP.exchangeRate = Math.max(1.5, Math.min(4.0, APP.exchangeRate + fluctuation));
    
    tickerPrice.textContent = '$' + APP.exchangeRate.toFixed(2);
    
    const changePercent = ((fluctuation / APP.exchangeRate) * 100).toFixed(1);
    if (tickerChange) {
      if (fluctuation >= 0) {
        tickerChange.textContent = '+' + Math.abs(changePercent) + '%';
        tickerChange.className = 'ticker-change up';
      } else {
        tickerChange.textContent = '-' + Math.abs(changePercent) + '%';
        tickerChange.className = 'ticker-change down';
      }
    }
    
    // Update exchange page rate displays
    const exchangeRateEl = document.getElementById('exchangeRate');
    if (exchangeRateEl) exchangeRateEl.textContent = APP.exchangeRate.toFixed(2);
    const convertRateEl = document.getElementById('convertRate');
    if (convertRateEl) convertRateEl.textContent = APP.exchangeRate.toFixed(2);
    
  }, 5000);
})();

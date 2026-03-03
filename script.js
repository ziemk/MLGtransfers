// =====================
// CONFIGURATION
// =====================
const API_URL = 'http://localhost:3000/api/book';

// =====================
// VÉRIFICATION DES TRADUCTIONS
// =====================
console.log('🔄 Checking translations object...');
if (typeof translations !== 'undefined') {
  console.log('✅ translations object loaded with languages:', Object.keys(translations));
} else {
  console.error('❌ translations object is not defined! Loading from embedded translations...');
}

// =====================
// BASE DE DONNÉES DES INDICATIFS TÉLÉPHONIQUES AVEC DRAPEAUX
// =====================
const countryCodes = [
    { code: '34', country: 'Spain', flag: '🇪🇸', name: 'Spain' },
    { code: '33', country: 'France', flag: '🇫🇷', name: 'France' },
    { code: '44', country: 'United Kingdom', flag: '🇬🇧', name: 'UK' },
    { code: '49', country: 'Germany', flag: '🇩🇪', name: 'Germany' },
    { code: '39', country: 'Italy', flag: '🇮🇹', name: 'Italy' },
    { code: '351', country: 'Portugal', flag: '🇵🇹', name: 'Portugal' },
    { code: '31', country: 'Netherlands', flag: '🇳🇱', name: 'Netherlands' },
    { code: '32', country: 'Belgium', flag: '🇧🇪', name: 'Belgium' },
    { code: '41', country: 'Switzerland', flag: '🇨🇭', name: 'Switzerland' },
    { code: '43', country: 'Austria', flag: '🇦🇹', name: 'Austria' },
    { code: '48', country: 'Poland', flag: '🇵🇱', name: 'Poland' },
    { code: '46', country: 'Sweden', flag: '🇸🇪', name: 'Sweden' },
    { code: '47', country: 'Norway', flag: '🇳🇴', name: 'Norway' },
    { code: '45', country: 'Denmark', flag: '🇩🇰', name: 'Denmark' },
    { code: '358', country: 'Finland', flag: '🇫🇮', name: 'Finland' },
    { code: '354', country: 'Iceland', flag: '🇮🇸', name: 'Iceland' },
    { code: '353', country: 'Ireland', flag: '🇮🇪', name: 'Ireland' },
    { code: '7', country: 'Russia', flag: '🇷🇺', name: 'Russia' },
    { code: '380', country: 'Ukraine', flag: '🇺🇦', name: 'Ukraine' },
    { code: '30', country: 'Greece', flag: '🇬🇷', name: 'Greece' },
    { code: '90', country: 'Turkey', flag: '🇹🇷', name: 'Turkey' },
    { code: '972', country: 'Israel', flag: '🇮🇱', name: 'Israel' },
    { code: '20', country: 'Egypt', flag: '🇪🇬', name: 'Egypt' },
    { code: '212', country: 'Morocco', flag: '🇲🇦', name: 'Morocco' },
    { code: '213', country: 'Algeria', flag: '🇩🇿', name: 'Algeria' },
    { code: '216', country: 'Tunisia', flag: '🇹🇳', name: 'Tunisia' },
    { code: '1', country: 'USA/Canada', flag: '🇺🇸', name: 'USA' },
    { code: '52', country: 'Mexico', flag: '🇲🇽', name: 'Mexico' },
    { code: '55', country: 'Brazil', flag: '🇧🇷', name: 'Brazil' },
    { code: '54', country: 'Argentina', flag: '🇦🇷', name: 'Argentina' },
    { code: '56', country: 'Chile', flag: '🇨🇱', name: 'Chile' },
    { code: '57', country: 'Colombia', flag: '🇨🇴', name: 'Colombia' },
    { code: '51', country: 'Peru', flag: '🇵🇪', name: 'Peru' },
    { code: '58', country: 'Venezuela', flag: '🇻🇪', name: 'Venezuela' },
    { code: '86', country: 'China', flag: '🇨🇳', name: 'China' },
    { code: '81', country: 'Japan', flag: '🇯🇵', name: 'Japan' },
    { code: '82', country: 'South Korea', flag: '🇰🇷', name: 'South Korea' },
    { code: '91', country: 'India', flag: '🇮🇳', name: 'India' },
    { code: '61', country: 'Australia', flag: '🇦🇺', name: 'Australia' },
    { code: '64', country: 'New Zealand', flag: '🇳🇿', name: 'New Zealand' },
    { code: '27', country: 'South Africa', flag: '🇿🇦', name: 'South Africa' },
    { code: '966', country: 'Saudi Arabia', flag: '🇸🇦', name: 'Saudi Arabia' },
    { code: '971', country: 'UAE', flag: '🇦🇪', name: 'UAE' },
    { code: '974', country: 'Qatar', flag: '🇶🇦', name: 'Qatar' },
    { code: '965', country: 'Kuwait', flag: '🇰🇼', name: 'Kuwait' }
];

// Trier par longueur de code (du plus long au plus court) pour éviter les conflits
countryCodes.sort((a, b) => b.code.length - a.code.length);

// =====================
// FONCTIONS TÉLÉPHONE
// =====================
function detectCountryFromPhone(phone) {
    if (!phone) return null;
    
    const cleaned = phone.replace(/[\s\-\(\)\+]/g, '');
    
    if (cleaned.startsWith('212')) {
        return countryCodes.find(c => c.code === '212');
    }
    
    for (const country of countryCodes) {
        if (cleaned.startsWith(country.code)) {
            return country;
        }
    }
    
    if (cleaned.startsWith('0')) {
        if (cleaned.startsWith('06') || cleaned.startsWith('07') || cleaned.startsWith('05')) {
            return countryCodes.find(c => c.code === '212');
        }
        return countryCodes.find(c => c.code === '34');
    }
    
    return null;
}

function setupPhoneInputEvents(phoneInput) {
    if (!phoneInput) return;
    
    let isDeleting = false;
    let lastLength = phoneInput.value.length;
    
    phoneInput.addEventListener('keydown', function(e) {
        if (e.key === 'Backspace' || e.key === 'Delete') {
            isDeleting = true;
        } else {
            isDeleting = false;
        }
    });
    
    phoneInput.addEventListener('input', function(e) {
        const currentPos = this.selectionStart;
        const currentLength = this.value.length;
        
        if (isDeleting) {
            lastLength = currentLength;
            isDeleting = false;
            return;
        }
        
        if (currentLength > lastLength) {
            const rawValue = this.value.replace(/\D/g, '');
            const country = detectCountryFromPhone(this.value);
            
            if (country && country.code === '212') {
                if (rawValue.length === 3) {
                    if (!this.value.includes(' ')) {
                        this.value = '+' + rawValue.slice(0, 3) + ' ';
                    }
                } else if (rawValue.length === 5) {
                    const expected = '+' + rawValue.slice(0, 3) + ' ' + rawValue.slice(3, 5);
                    if (this.value !== expected) {
                        this.value = expected + ' ';
                    }
                } else if (rawValue.length === 7) {
                    const expected = '+' + rawValue.slice(0, 3) + ' ' + rawValue.slice(3, 5) + ' ' + rawValue.slice(5, 7);
                    if (this.value !== expected) {
                        this.value = expected + ' ';
                    }
                } else if (rawValue.length === 9) {
                    const expected = '+' + rawValue.slice(0, 3) + ' ' + rawValue.slice(3, 5) + ' ' + rawValue.slice(5, 7) + ' ' + rawValue.slice(7, 9);
                    if (this.value !== expected) {
                        this.value = expected + ' ';
                    }
                }
            }
        }
        
        updatePhoneFlagIcon(this);
        
        if (this.value.length !== currentLength) {
            const newPos = currentPos + (this.value.length - currentLength);
            this.setSelectionRange(newPos, newPos);
        }
        
        lastLength = this.value.length;
    });
    
    phoneInput.addEventListener('input', function() {
        clearTimeout(this.validateTimeout);
        this.validateTimeout = setTimeout(() => {
            if (this.value && !validatePhone(this.value)) {
                showFieldError(this, translations[currentLang]?.['validation.phone.invalid'] || 'Invalid phone number format');
            } else {
                clearFieldError(this);
            }
        }, 500);
    });
    
    phoneInput.addEventListener('blur', function() {
        formatPhoneInput(this);
        
        if (this.value && !validatePhone(this.value)) {
            showFieldError(this, translations[currentLang]?.['validation.phone.invalid'] || 'Invalid phone number format');
        } else if (!this.value) {
            showFieldError(this, translations[currentLang]?.['validation.phone.required'] || 'Phone number is required');
        }
    });
    
    phoneInput.addEventListener('focus', function() {
        if (!this.value) {
            this.value = '+';
            setTimeout(() => {
                this.setSelectionRange(1, 1);
            }, 10);
        }
    });
}

function updatePhoneFlagIcon(phoneInput) {
    const phoneWrapper = phoneInput.closest('.phone-input-wrapper') || phoneInput.parentNode;
    const iconElement = phoneWrapper.querySelector('.phone-flag-icon');
    
    if (!iconElement) return;
    
    const phone = phoneInput.value;
    const country = detectCountryFromPhone(phone);
    
    if (country) {
        iconElement.textContent = country.flag;
        iconElement.setAttribute('title', `${country.name} (+${country.code})`);
        iconElement.style.fontSize = '20px';
    } else {
        iconElement.textContent = '📱';
        iconElement.setAttribute('title', 'Phone');
        iconElement.style.fontSize = '16px';
    }
}

function formatPhoneInput(input) {
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const oldLength = input.value.length;
    
    let rawValue = input.value;
    let hasPlus = rawValue.startsWith('+');
    let digitsOnly = rawValue.replace(/\D/g, '');
    
    if (digitsOnly.length > 0) {
        const country = detectCountryFromPhone(rawValue);
        let formatted = '';
        
        if (hasPlus) {
            formatted = '+' + digitsOnly;
        } else {
            formatted = digitsOnly;
        }
        
        if (country && country.code === '212') {
            if (digitsOnly.length <= 2) {
                formatted = hasPlus ? '+' + digitsOnly : digitsOnly;
            } else if (digitsOnly.length <= 3) {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 3);
            } else if (digitsOnly.length <= 5) {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 3) + ' ' + digitsOnly.slice(3, 5);
            } else if (digitsOnly.length <= 7) {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 3) + ' ' + digitsOnly.slice(3, 5) + ' ' + digitsOnly.slice(5, 7);
            } else if (digitsOnly.length <= 9) {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 3) + ' ' + digitsOnly.slice(3, 5) + ' ' + digitsOnly.slice(5, 7) + ' ' + digitsOnly.slice(7, 9);
            } else {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 3) + ' ' + digitsOnly.slice(3, 5) + ' ' + digitsOnly.slice(5, 7) + ' ' + digitsOnly.slice(7, 9) + ' ' + digitsOnly.slice(9, 11);
            }
        } else if (country && country.code === '34') {
            if (digitsOnly.length <= 2) {
                formatted = hasPlus ? '+' + digitsOnly : digitsOnly;
            } else if (digitsOnly.length <= 5) {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 2) + ' ' + digitsOnly.slice(2, 5);
            } else if (digitsOnly.length <= 8) {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 2) + ' ' + digitsOnly.slice(2, 5) + ' ' + digitsOnly.slice(5, 8);
            } else {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 2) + ' ' + digitsOnly.slice(2, 5) + ' ' + digitsOnly.slice(5, 8) + ' ' + digitsOnly.slice(8, 11);
            }
        } else if (country && country.code === '33') {
            if (digitsOnly.length <= 2) {
                formatted = hasPlus ? '+' + digitsOnly : digitsOnly;
            } else if (digitsOnly.length <= 3) {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 2) + ' ' + digitsOnly.slice(2, 3);
            } else if (digitsOnly.length <= 5) {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 2) + ' ' + digitsOnly.slice(2, 3) + ' ' + digitsOnly.slice(3, 5);
            } else if (digitsOnly.length <= 7) {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 2) + ' ' + digitsOnly.slice(2, 3) + ' ' + digitsOnly.slice(3, 5) + ' ' + digitsOnly.slice(5, 7);
            } else if (digitsOnly.length <= 9) {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 2) + ' ' + digitsOnly.slice(2, 3) + ' ' + digitsOnly.slice(3, 5) + ' ' + digitsOnly.slice(5, 7) + ' ' + digitsOnly.slice(7, 9);
            }
        } else if (country && country.code === '44') {
            if (digitsOnly.length <= 2) {
                formatted = hasPlus ? '+' + digitsOnly : digitsOnly;
            } else if (digitsOnly.length <= 6) {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 2) + ' ' + digitsOnly.slice(2, 6);
            } else {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 2) + ' ' + digitsOnly.slice(2, 6) + ' ' + digitsOnly.slice(6, 11);
            }
        } else if (country && country.code === '1') {
            if (digitsOnly.length <= 1) {
                formatted = hasPlus ? '+' + digitsOnly : digitsOnly;
            } else if (digitsOnly.length <= 4) {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 1) + ' (' + digitsOnly.slice(1, 4);
            } else if (digitsOnly.length <= 7) {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 1) + ' (' + digitsOnly.slice(1, 4) + ') ' + digitsOnly.slice(4, 7);
            } else {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 1) + ' (' + digitsOnly.slice(1, 4) + ') ' + digitsOnly.slice(4, 7) + '-' + digitsOnly.slice(7, 11);
            }
        } else {
            if (digitsOnly.length <= 3) {
                formatted = (hasPlus ? '+' : '') + digitsOnly;
            } else if (digitsOnly.length <= 6) {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 3) + ' ' + digitsOnly.slice(3, 6);
            } else if (digitsOnly.length <= 9) {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 3) + ' ' + digitsOnly.slice(3, 6) + ' ' + digitsOnly.slice(6, 9);
            } else {
                formatted = (hasPlus ? '+' : '') + digitsOnly.slice(0, 3) + ' ' + digitsOnly.slice(3, 6) + ' ' + digitsOnly.slice(6, 9) + ' ' + digitsOnly.slice(9, 12);
            }
        }
        
        input.value = formatted;
    } else {
        input.value = '';
    }
    
    updatePhoneFlagIcon(input);
    
    setTimeout(() => {
        const newLength = input.value.length;
        const diff = newLength - oldLength;
        
        if (diff > 0) {
            input.setSelectionRange(newLength, newLength);
        } else if (diff < 0) {
            const newPos = Math.max(start + diff, 0);
            input.setSelectionRange(newPos, newPos);
        } else {
            input.setSelectionRange(start, end);
        }
    }, 10);
}

// =====================
// VALIDATION DES FORMATS
// =====================
function validatePhone(phone) {
    if (!phone || phone.trim() === '') return false;
    
    const cleaned = phone.replace(/[\s\-\(\)]/g, '');
    const phoneRegex = /^(?:\+?\d{1,3}|00\d{1,3})?[\s\-]?\(?\d{1,4}\)?[\s\-]?\d{1,4}[\s\-]?\d{1,4}[\s\-]?\d{0,4}$/;
    
    const digitsOnly = cleaned.replace(/\D/g, '');
    if (digitsOnly.length < 9 || digitsOnly.length > 15) return false;
    
    const moroccoRegex = /^(?:\+212|00212|0)[5-7][0-9]{8}$/;
    const spanishRegex = /^(?:\+34|0034)?[6-9][0-9]{8}$/;
    
    return phoneRegex.test(phone) || spanishRegex.test(digitsOnly) || moroccoRegex.test(digitsOnly);
}

function validateEmail(email) {
    if (!email || email.trim() === '') return false;
    
    const emailRegex = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    
    return emailRegex.test(email.toLowerCase());
}

function validateFlightNumber(flight) {
    if (!flight || flight.trim() === '') return true;
    
    const cleaned = flight.trim().toUpperCase();
    const flightRegex = /^[A-Z]{2,3}\s?\d{1,4}$/;
    
    return flightRegex.test(cleaned);
}

function formatFlightInput(input) {
    let value = input.value.trim().toUpperCase();
    value = value.replace(/[^A-Z0-9\s]/g, '');
    
    const match = value.match(/^([A-Z]+)\s*(\d+)$/);
    
    if (match) {
        const letters = match[1];
        const numbers = match[2];
        
        if (letters.length <= 3) {
            input.value = letters + ' ' + numbers;
        }
    }
}

// =====================
// AFFICHAGE DES MESSAGES D'ERREUR
// =====================
function showFieldError(input, message) {
    const existingError = input.parentNode.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
    
    input.classList.add('error');
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.style.cssText = `
        color: var(--danger);
        font-size: 12px;
        margin-top: 5px;
        padding-left: 5px;
    `;
    errorDiv.textContent = message;
    
    input.parentNode.appendChild(errorDiv);
}

function clearFieldError(input) {
    input.classList.remove('error');
    const existingError = input.parentNode.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
}

// =====================
// VALIDATION EN TEMPS RÉEL
// =====================
function setupRealtimeValidation() {
    const phoneInput = document.getElementById('clientPhone');
    if (phoneInput) {
        if (!phoneInput.parentNode.classList.contains('phone-input-wrapper')) {
            setupPhoneInputWithFlag(phoneInput);
        }
        
        phoneInput.addEventListener('input', function() {
            formatPhoneInput(this);
            
            if (this.value && !validatePhone(this.value)) {
                showFieldError(this, translations[currentLang]?.['validation.phone.invalid'] || 'Invalid phone number format');
            } else {
                clearFieldError(this);
            }
        });
        
        phoneInput.addEventListener('blur', function() {
            if (this.value && !validatePhone(this.value)) {
                showFieldError(this, translations[currentLang]?.['validation.phone.invalid'] || 'Invalid phone number format');
            } else if (!this.value) {
                showFieldError(this, translations[currentLang]?.['validation.phone.required'] || 'Phone number is required');
            }
        });
    }
    
    const emailInput = document.getElementById('clientEmail');
    if (emailInput) {
        emailInput.addEventListener('input', function() {
            if (this.value && !validateEmail(this.value)) {
                showFieldError(this, translations[currentLang]?.['validation.email.invalid'] || 'Invalid email address');
            } else {
                clearFieldError(this);
            }
        });
        
        emailInput.addEventListener('blur', function() {
            if (this.value && !validateEmail(this.value)) {
                showFieldError(this, translations[currentLang]?.['validation.email.invalid'] || 'Invalid email address');
            } else if (!this.value) {
                showFieldError(this, translations[currentLang]?.['validation.email.required'] || 'Email is required');
            }
        });
    }
    
    const flightInput = document.getElementById('flight');
    if (flightInput) {
        flightInput.addEventListener('input', function() {
            formatFlightInput(this);
            
            if (this.value && !validateFlightNumber(this.value)) {
                showFieldError(this, translations[currentLang]?.['validation.flight.invalid'] || 'Invalid flight number format (e.g., FR1234)');
            } else {
                clearFieldError(this);
            }
        });
    }
}

// =====================
// VALIDATION DU FORMULAIRE DÉTAILLÉ
// =====================
function validateDetailedForm() {
    const name = document.getElementById('clientName');
    const email = document.getElementById('clientEmail');
    const phone = document.getElementById('clientPhone');
    const departureAddress = document.getElementById('departureAddress');
    
    let isValid = true;
    
    document.querySelectorAll('.field-error').forEach(el => el.remove());
    document.querySelectorAll('.form-control').forEach(el => el.classList.remove('error'));
    
    if (!name.value || name.value.trim() === '') {
        showFieldError(name, translations[currentLang]?.['validation.name.required'] || 'Name is required');
        isValid = false;
    }
    
    if (!email.value || email.value.trim() === '') {
        showFieldError(email, translations[currentLang]?.['validation.email.required'] || 'Email is required');
        isValid = false;
    } else if (!validateEmail(email.value)) {
        showFieldError(email, translations[currentLang]?.['validation.email.invalid'] || 'Please enter a valid email address');
        isValid = false;
    }
    
    if (!phone.value || phone.value.trim() === '') {
        showFieldError(phone, translations[currentLang]?.['validation.phone.required'] || 'Phone number is required');
        isValid = false;
    } else if (!validatePhone(phone.value)) {
        showFieldError(phone, translations[currentLang]?.['validation.phone.invalid'] || 'Please enter a valid phone number (e.g., +34 123 456 789)');
        isValid = false;
    }
    
    if (!departureAddress.value || departureAddress.value.trim() === '') {
        showFieldError(departureAddress, translations[currentLang]?.['validation.address.required'] || 'Departure address is required');
        isValid = false;
    }
    
    const flight = document.getElementById('flight');
    if (flight && flight.value && !validateFlightNumber(flight.value)) {
        showFieldError(flight, translations[currentLang]?.['validation.flight.invalid'] || 'Please enter a valid flight number (e.g., FR1234)');
        isValid = false;
    }
    
    return isValid;
}

function setupPhoneInputWithFlag(phoneInput) {
    if (!phoneInput) return;
    
    if (phoneInput.parentNode.classList.contains('phone-input-wrapper')) {
        return;
    }
    
    const wrapper = document.createElement('div');
    wrapper.className = 'phone-input-wrapper';
    wrapper.style.position = 'relative';
    wrapper.style.display = 'flex';
    wrapper.style.alignItems = 'center';
    
    phoneInput.parentNode.insertBefore(wrapper, phoneInput);
    wrapper.appendChild(phoneInput);
    
    const flagIcon = document.createElement('span');
    flagIcon.className = 'phone-flag-icon';
    flagIcon.textContent = '📱';
    flagIcon.style.position = 'absolute';
    flagIcon.style.left = '12px';
    flagIcon.style.top = '50%';
    flagIcon.style.transform = 'translateY(-50%)';
    flagIcon.style.fontSize = '16px';
    flagIcon.style.zIndex = '2';
    flagIcon.style.pointerEvents = 'none';
    flagIcon.style.transition = 'all 0.2s ease';
    
    wrapper.appendChild(flagIcon);
    
    phoneInput.style.paddingLeft = '45px !important';
    
    setTimeout(() => updatePhoneFlagIcon(phoneInput), 100);
}

// =====================
// LANGUAGE MANAGEMENT SYSTEM
// =====================
let currentLang = localStorage.getItem('preferredLanguage') || 'en';

function updateLanguage(lang) {
  if (!translations[lang]) {
    console.error(`Language ${lang} not found in translations`);
    return;
  }
  
  currentLang = lang;
  localStorage.setItem('preferredLanguage', lang);
  
  document.documentElement.lang = lang;
  
  if (lang === 'ar') {
    document.body.dir = 'rtl';
    document.body.classList.add('rtl');
  } else {
    document.body.dir = 'ltr';
    document.body.classList.remove('rtl');
  }
  
  updateAllTexts();
  populateCityDropdowns();
  
  const languageSelect = document.getElementById('languageSelect');
  if (languageSelect) {
    languageSelect.value = lang;
  }
  
  console.log(`🌐 Language changed to: ${lang}`);
}

function updateAllTexts() {
  console.log('🔄 Updating all texts to language:', currentLang);
  
  if (!translations || !translations[currentLang]) {
    console.error(`❌ No translations found for language: ${currentLang}`);
    return;
  }
  
  const langData = translations[currentLang];
  let updatedCount = 0;
  let missingCount = 0;
  
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.getAttribute('data-i18n');
    
    const isDynamicField = element.id && [
      'sFrom', 'sTo', 'sPassengers', 'sTrip', 'sDate', 'sTime', 'price'
    ].includes(element.id);
    
    if (isDynamicField) {
      return;
    }
    
    if (key && langData[key]) {
      element.textContent = langData[key];
      updatedCount++;
    } else if (key) {
      console.warn(`  ⚠️ Missing translation key: "${key}" for ${currentLang}`);
      missingCount++;
    }
  });
  
  document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
    const key = element.getAttribute('data-i18n-placeholder');
    if (key && langData[key]) {
      element.placeholder = langData[key];
      updatedCount++;
    }
  });
  
  document.querySelectorAll('option[data-i18n]').forEach(element => {
    const key = element.getAttribute('data-i18n');
    if (key && langData[key]) {
      element.textContent = langData[key];
      updatedCount++;
    }
  });
  
  updateFormPlaceholders();
  updateDateTimeFormat();
  
  console.log(`✅ Translation complete: ${updatedCount} items updated, ${missingCount} missing keys`);
}

function updateFormPlaceholders() {
  const placeholders = {
    'clientName': 'form.full_name_placeholder',
    'clientEmail': 'form.email_placeholder',
    'clientPhone': 'form.phone_placeholder',
    'departureAddress': 'form.departure_address_placeholder',
    'address': 'form.destination_address_placeholder',
    'flight': 'form.flight_placeholder',
    'message': 'form.special_requests_placeholder',
    'reviewName': 'form.full_name_placeholder',
    'reviewEmail': 'form.email_placeholder',
    'reviewText': 'leave_review.review_placeholder'
  };
  
  for (const [id, key] of Object.entries(placeholders)) {
    const element = document.getElementById(id);
    if (element && translations[currentLang] && translations[currentLang][key]) {
      element.placeholder = translations[currentLang][key];
    }
  }
}

function updateDateTimeFormat() {
  const dateInput = document.getElementById('date');
  if (dateInput) {
    const dateExamples = {
      'en': 'DD/MM/YYYY',
      'fr': 'JJ/MM/AAAA',
      'es': 'DD/MM/AAAA',
      'ar': 'يوم/شهر/سنة'
    };
    
    if (dateExamples[currentLang]) {
      dateInput.setAttribute('placeholder', dateExamples[currentLang]);
    }
  }
  
  const timeInput = document.getElementById('time');
  if (timeInput) {
    timeInput.setAttribute('placeholder', 'HH:MM');
  }
}

// =====================
// BASE DE DONNÉES DES VILLES
// =====================
const citiesDatabase = [
    { value: "aeropuerto-malaga", text: "Málaga Airport", type: "airport" },
    { value: "estacion-tren-malaga", text: "Málaga Train Station", type: "station" },
    { value: "malaga-centro", text: "Málaga Center", type: "city" },
    { value: "algeciras", text: "Algeciras", type: "city" },
    { value: "almeria", text: "Almería", type: "city" },
    { value: "almunecar", text: "Almuñécar", type: "city" },
    { value: "benahavis", text: "Benahavís", type: "town" },
    { value: "benalmadena", text: "Benalmádena", type: "city" },
    { value: "cadiz", text: "Cádiz", type: "city" },
    { value: "calahonda", text: "Calahonda", type: "town" },
    { value: "casares", text: "Casares", type: "town" },
    { value: "cordoba", text: "Córdoba", type: "city" },
    { value: "elviria", text: "Elviria", type: "area" },
    { value: "estepona", text: "Estepona", type: "city" },
    { value: "fuengirola", text: "Fuengirola", type: "city" },
    { value: "gibraltar", text: "Gibraltar", type: "city" },
    { value: "granada", text: "Granada", type: "city" },
    { value: "jerez", text: "Jerez de la Frontera", type: "city" },
    { value: "la-alcaidesa", text: "La Alcaidesa", type: "area" },
    { value: "malaga", text: "Málaga", type: "city" },
    { value: "manilva", text: "Manilva", type: "town" },
    { value: "marbella", text: "Marbella", type: "city" },
    { value: "mijas-costa", text: "Mijas Costa", type: "city" },
    { value: "mijas-pueblo", text: "Mijas Pueblo", type: "town" },
    { value: "motril", text: "Motril", type: "city" },
    { value: "nerja", text: "Nerja", type: "city" },
    { value: "nueva-andalucia", text: "Nueva Andalucía", type: "area" },
    { value: "puerto-banus", text: "Puerto Banús", type: "port" },
    { value: "puerto-duquesa", text: "Puerto de la Duquesa", type: "port" },
    { value: "rincon-de-la-victoria", text: "Rincón de la Victoria", type: "town" },
    { value: "ronda", text: "Ronda", type: "city" },
    { value: "sabinillas", text: "Sabinillas", type: "town" },
    { value: "san-pedro-alcantara", text: "San Pedro Alcántara", type: "town" },
    { value: "sevilla", text: "Sevilla", type: "city" },
    { value: "sierra-nevada", text: "Sierra Nevada", type: "mountain" },
    { value: "sotogrande", text: "Sotogrande", type: "area" },
    { value: "tarifa", text: "Tarifa", type: "city" },
    { value: "torre-mar", text: "Torre del Mar", type: "town" },
    { value: "torremolinos", text: "Torremolinos", type: "city" },
    { value: "torrox", text: "Torrox", type: "town" }
];
// =====================
// PRIX DES TRANSFERTS
// =====================
const priceDatabase = {
    marbella: { sedan: 70, minivan: 105 },
    estepona: { sedan: 89, minivan: 134 },
    nerja: { sedan: 79, minivan: 107 },
    "malaga-centro": { sedan: 35, minivan: 49 },
    "estacion-tren-malaga": { sedan: 35, minivan: 49 },
    "malaga-center": { sedan: 35, minivan: 49 },
    torremolinos: { sedan: 35, minivan: 49 },
    benalmadena: { sedan: 40, minivan: 56 },
    fuengirola: { sedan: 45, minivan: 63 },
    "mijas-costa": { sedan: 50, minivan: 70 },
    "mijas-pueblo": { sedan: 50, minivan: 70 },
    "rincon-de-la-victoria": { sedan: 50, minivan: 70 },
    calahonda: { sedan: 55, minivan: 77 },
    "torre-del-mar": { sedan: 60, minivan: 84 },
    "torre-mar": { sedan: 60, minivan: 84 },
    elviria: { sedan: 60, minivan: 84 },
    torrox: { sedan: 70, minivan: 98 },
    "puerto-banus": { sedan: 75, minivan: 113 },
    benahavis: { sedan: 85, minivan: 126 },
    manilva: { sedan: 109, minivan: 135 },
    sabinillas: { sedan: 109, minivan: 135 },
    "puerto-de-la-duquesa": { sedan: 109, minivan: 135 },
    "puerto-duquesa": { sedan: 109, minivan: 135 },
    casares: { sedan: 99, minivan: 134 },
    sotogrande: { sedan: 120, minivan: 168 },
    "la-alcaidesa": { sedan: 130, minivan: 177 },
    gibraltar: { sedan: 139, minivan: 189 },
    almunecar: { sedan: 95, minivan: 143 },
    motril: { sedan: 114, minivan: 171 },
    ronda: { sedan: 114, minivan: 160 },
    granada: { sedan: 160, minivan: 240 },
    cordoba: { sedan: 180, minivan: 270 },
    sevilla: { sedan: 239, minivan: 359 },
    tarifa: { sedan: 180, minivan: 270 },
    cadiz: { sedan: 240, minivan: 335 },
    jerez: { sedan: 220, minivan: 308 },
    almeria: { sedan: 260, minivan: 390 },
    "nueva-andalucia": { sedan: 80, minivan: 109 },
    "san-pedro-alcantara": { sedan: 85, minivan: 119 },
    "sierra-nevada": { sedan: 240, minivan: 336 },
    algeciras: { sedan: 150, minivan: 210 },
    malaga: { sedan: 35, minivan: 49 },
    "aeropuerto-malaga": { sedan: 35, minivan: 49 }
};

// =====================
// FONCTION DE CALCUL DES PRIX
// =====================
function calculatePrice(from, to, passengers, tripType = 'oneway') {
    if (!from || !to) return 60;
    
    function normalizeKey(str) {
        return str.toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/\s+/g, '-')
            .replace(/[()]/g, '')
            .replace(/[^a-z0-9-]/g, '');
    }

    const fromKey = normalizeKey(from);
    const toKey = normalizeKey(to);
    
    const mainPoints = ["aeropuerto-malaga", "estacion-tren-malaga", "malaga-centro"];
    
    const isFromMain = mainPoints.includes(fromKey);
    const isToMain = mainPoints.includes(toKey);
    
    if (!isFromMain && !isToMain) {
        return 60;
    }
    
    let destinationKey = '';
    if (isFromMain && !isToMain) {
        destinationKey = toKey;
    } else if (!isFromMain && isToMain) {
        destinationKey = fromKey;
    } else {
        destinationKey = toKey;
    }
    
    const priceData = priceDatabase[destinationKey] || priceDatabase.malaga;
    let basePrice = priceData.sedan;
    
    basePrice += 8;
    
    let totalPrice = basePrice;
    const passengerCount = parseInt(passengers) || 1;
    
    if (passengerCount > 4) {
        const minivanPrice = priceData.minivan;
        totalPrice = minivanPrice + 8;
        totalPrice = totalPrice * 1.5;
    } else {
        totalPrice = basePrice;
    }
    
    if (tripType === 'round') {
        totalPrice *= 2;
    }
    
    totalPrice = Math.round(totalPrice * 100) / 100;
    
    return totalPrice;
}

// =====================
// AUTOCOMPLETE SYSTEM
// =====================
class Autocomplete {
  constructor(inputId, dropdownId) {
    this.input = document.getElementById(inputId);
    this.dropdown = document.getElementById(dropdownId);
    this.selectedIndex = -1;
    this.results = [];
    
    if (this.input && this.dropdown) {
      this.init();
    }
  }
  
  init() {
    this.input.addEventListener('input', (e) => this.handleInput(e));
    this.input.addEventListener('keydown', (e) => this.handleKeyDown(e));
    
    document.addEventListener('click', (e) => {
      if (!this.input.contains(e.target) && !this.dropdown.contains(e.target)) {
        this.closeDropdown();
      }
    });
  }
  
  normalizeString(str) {
    return str.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, '');
  }
  
  handleInput(e) {
    const query = e.target.value.toLowerCase().trim();
    
    if (query.length < 2) {
      this.closeDropdown();
      return;
    }
    
    const normalizedQuery = this.normalizeString(query);
    
    this.results = citiesDatabase.filter(city => {
      const normalizedCityName = this.normalizeString(city.text);
      return normalizedCityName.startsWith(normalizedQuery);
    }).slice(0, 10);
    
    if (this.results.length > 0) {
      this.showDropdown();
    } else {
      this.closeDropdown();
    }
  }
  
  handleKeyDown(e) {
    if (!this.dropdown.classList.contains('show')) return;
    
    switch(e.key) {
      case 'ArrowDown':
        e.preventDefault();
        this.selectedIndex = Math.min(this.selectedIndex + 1, this.results.length - 1);
        this.highlightSelected();
        break;
      case 'ArrowUp':
        e.preventDefault();
        this.selectedIndex = Math.max(this.selectedIndex - 1, -1);
        this.highlightSelected();
        break;
      case 'Enter':
        e.preventDefault();
        if (this.selectedIndex >= 0) {
          this.selectResult(this.results[this.selectedIndex]);
        }
        break;
      case 'Escape':
        this.closeDropdown();
        break;
    }
  }
  
  showDropdown() {
    this.dropdown.innerHTML = '';
    this.selectedIndex = -1;
    
    this.results.forEach((city, index) => {
      const item = document.createElement('div');
      item.className = 'autocomplete-item';
      item.textContent = city.text;
      item.dataset.index = index;
      item.dataset.type = city.type;
      item.dataset.value = city.value;
      
      const icon = this.getIconForType(city.type);
      if (icon) {
        item.innerHTML = `${icon} ${city.text}`;
      }
      
      item.addEventListener('click', () => this.selectResult(city));
      item.addEventListener('mouseenter', () => {
        this.selectedIndex = index;
        this.highlightSelected();
      });
      
      this.dropdown.appendChild(item);
    });
    
    this.dropdown.style.display = 'block';
    this.dropdown.classList.add('show');
  }
  
  closeDropdown() {
    this.dropdown.style.display = 'none';
    this.dropdown.classList.remove('show');
    this.selectedIndex = -1;
  }
  
  highlightSelected() {
    const items = this.dropdown.querySelectorAll('.autocomplete-item');
    items.forEach((item, index) => {
      item.classList.toggle('selected', index === this.selectedIndex);
      
      if (index === this.selectedIndex) {
        item.scrollIntoView({ block: 'nearest' });
      }
    });
  }
  
  selectResult(city) {
    this.input.value = city.text;
    this.input.dataset.selectedValue = city.value;
    this.input.dataset.selectedType = city.type;
    this.closeDropdown();
    
    this.input.dispatchEvent(new Event('change', { bubbles: true }));
    updatePriceDisplay();
    
    if (typeof updateEstimatedPriceDisplay === 'function') {
        updateEstimatedPriceDisplay();
    }
  }
  
  getIconForType(type) {
    const icons = {
      'airport': '✈️',
      'station': '🚉',
      'city': '🏙️',
      'town': '🏘️',
      'port': '⚓',
      'area': '📍',
      'mountain': '⛰️'
    };
    return icons[type] || '📍';
  }
}

// =====================
// POPULATION DES LISTES DÉROULANTES
// =====================
function populateCityDropdowns() {
    const originSelect = document.getElementById('origin');
    const destinationSelect = document.getElementById('destination');
    
    if (!originSelect || !destinationSelect) return;
    
    const mainDestinations = ["aeropuerto-malaga", "estacion-tren-malaga", "malaga-centro"];
    const mainDestinationsText = {
        'en': '--- Main Destinations ---',
        'es': '--- Destinos Principales ---',
        'fr': '--- Destinations Principales ---',
        'ar': '--- الوجهات الرئيسية ---'
    };
    
    const otherDestinationsText = {
        'en': '--- Other Destinations ---',
        'es': '--- Otros Destinos ---',
        'fr': '--- Autres Destinations ---',
        'ar': '--- وجهات أخرى ---'
    };
    
    function fillSelect(select, isOrigin) {
        select.innerHTML = `<option value="" disabled selected>${isOrigin ? 
            (translations[currentLang]?.['form.origin_placeholder'] || 'Select your origin') : 
            (translations[currentLang]?.['form.destination_placeholder'] || 'Select your destination')}</option>`;
        
        const otherValue = isOrigin ? 
            (destinationSelect.value ? destinationSelect.dataset.selectedValue : null) : 
            (originSelect.value ? originSelect.dataset.selectedValue : null);
        
        let availableCities = citiesDatabase;
        if (otherValue) {
            availableCities = citiesDatabase.filter(c => c.value !== otherValue);
        }
        
        const mainCities = availableCities.filter(c => mainDestinations.includes(c.value));
        const otherCities = availableCities.filter(c => !mainDestinations.includes(c.value));
        
        mainCities.sort((a, b) => a.text.localeCompare(b.text));
        otherCities.sort((a, b) => a.text.localeCompare(b.text));
        
        if (mainCities.length > 0) {
            const mainGroup = document.createElement('optgroup');
            mainGroup.label = mainDestinationsText[currentLang] || mainDestinationsText['en'];
            mainGroup.style.fontWeight = 'bold';
            mainGroup.style.color = '#1a2b49';
            
            mainCities.forEach(city => {
                const option = document.createElement('option');
                option.value = city.value;
                option.textContent = city.text;
                option.style.fontWeight = '600';
                option.style.color = '#1a2b49';
                mainGroup.appendChild(option);
            });
            
            select.appendChild(mainGroup);
        }
        
        if (otherCities.length > 0) {
            const otherGroup = document.createElement('optgroup');
            otherGroup.label = otherDestinationsText[currentLang] || otherDestinationsText['en'];
            
            otherCities.forEach(city => {
                const option = document.createElement('option');
                option.value = city.value;
                option.textContent = city.text;
                otherGroup.appendChild(option);
            });
            
            select.appendChild(otherGroup);
        }
    }
    
    fillSelect(originSelect, true);
    fillSelect(destinationSelect, false);
    
    if (originSelect.dataset.selectedValue) {
        originSelect.value = originSelect.dataset.selectedValue;
    }
    if (destinationSelect.dataset.selectedValue) {
        destinationSelect.value = destinationSelect.dataset.selectedValue;
    }
}

// =====================
// MISE À JOUR DU PRIX
// =====================
function updateEstimatedPriceDisplay() {
    const fromInput = document.getElementById('from');
    const toInput = document.getElementById('to');
    const passengersInput = document.getElementById('passengers');
    const tripTypeSelect = document.getElementById('tripType');
    const priceDisplay = document.getElementById('estimatedPriceDisplay');

    if (!priceDisplay) return;

    const from = fromInput?.dataset.selectedValue || fromInput?.value;
    const to = toInput?.dataset.selectedValue || toInput?.value;
    const passengers = passengersInput?.value;
    const tripType = tripTypeSelect?.value;

    if (from && to && from !== to) {
        const price = calculatePrice(from, to, passengers, tripType);
        priceDisplay.textContent = price.toFixed(2) + ' €';
    } else {
        priceDisplay.textContent = '0.00 €';
    }
}

function updatePriceDisplay() {
    const fromInput = document.getElementById('from');
    const toInput = document.getElementById('to');
    const passengersInput = document.getElementById('passengers');
    const tripTypeSelect = document.getElementById('tripType');
    const priceElement = document.getElementById('price');
    
    if (!fromInput || !toInput || !passengersInput || !tripTypeSelect || !priceElement) {
        return;
    }
    
    const from = fromInput.dataset.selectedValue || fromInput.value;
    const to = toInput.dataset.selectedValue || toInput.value;
    const passengers = passengersInput.value;
    const tripType = tripTypeSelect.value;
    
    if (from && to && from !== to) {
        const price = calculatePrice(from, to, passengers, tripType);
        priceElement.textContent = price;
    } else {
        priceElement.textContent = '0';
    }
}

// =====================
// FORM VALIDATION
// =====================
function validateForm() {
  const from = document.getElementById('from');
  const to = document.getElementById('to');
  const passengers = document.getElementById('passengers');
  
  let isValid = true;
  
  document.querySelectorAll('.error-message').forEach(el => el.remove());
  document.querySelectorAll('.form-control').forEach(el => el.classList.remove('error'));
  
  if (!from.value || !from.dataset.selectedValue) {
    showError(from, translations[currentLang]?.['validation.origin'] || 'Please select a valid origin');
    isValid = false;
  }
  
  if (!to.value || !to.dataset.selectedValue) {
    showError(to, translations[currentLang]?.['validation.destination'] || 'Please select a valid destination');
    isValid = false;
  }
  
  if (!passengers.value || parseInt(passengers.value) < 1 || parseInt(passengers.value) > 8) {
    showError(passengers, translations[currentLang]?.['validation.passengers'] || 'Please enter a valid number of passengers (1-8)');
    isValid = false;
  }
  
  if (from.value === to.value && from.value) {
    showError(from, translations[currentLang]?.['validation.different'] || 'Origin and destination must be different');
    showError(to, translations[currentLang]?.['validation.different'] || 'Origin and destination must be different');
    isValid = false;
  }
  
  return isValid;
}

function showError(input, message) {
  input.classList.add('error');
  
  const errorDiv = document.createElement('div');
  errorDiv.className = 'error-message';
  errorDiv.style.cssText = `
    color: var(--danger);
    font-size: 12px;
    margin-top: 5px;
    padding-left: 5px;
  `;
  errorDiv.textContent = message;
  
  input.parentNode.appendChild(errorDiv);
}

// =====================
// REVIEW SYSTEM - MODAL VERSION (VERSION FINALE CORRIGÉE)
// =====================
function initReviewSystem() {
    console.log('Initialisation du système de reviews...');
    
    const floatingBtn = document.getElementById('floatingReviewBtn');
    const modal = document.getElementById('reviewModal');
    const closeBtn = document.getElementById('closeReviewModal');
    const reviewForm = document.getElementById('reviewForm');
    
    if (!floatingBtn) console.error('❌ floatingReviewBtn non trouvé');
    if (!modal) console.error('❌ reviewModal non trouvé');
    if (!closeBtn) console.error('❌ closeReviewModal non trouvé');
    if (!reviewForm) console.error('❌ reviewForm non trouvé');
    
    if (!floatingBtn || !modal || !reviewForm) return;
    
    // Fonction de fermeture (définie AVANT de l'utiliser)
    window.closeReviewModal = function() {
        console.log('Fermeture de la modale');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
        
        // Réinitialiser le formulaire
        if (reviewForm) reviewForm.reset();
        
        // Réinitialiser les étoiles
        const stars = document.querySelectorAll('.rating-stars input');
        stars.forEach(star => star.checked = false);
        
        // Vider la prévisualisation photo
        const photoPreview = document.getElementById('modalPhotoPreview');
        if (photoPreview) photoPreview.innerHTML = '';
        
        // Cacher le message de succès
        const formContainer = modal?.querySelector('.review-form-container');
        const successMsg = document.getElementById('modalReviewSuccess');
        if (formContainer) formContainer.style.display = 'block';
        if (successMsg) successMsg.classList.add('hidden');
    };
    
    // Ouvrir la modale
    floatingBtn.addEventListener('click', () => {
        console.log('Ouverture de la modale');
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    });
    
    // Fermer la modale avec le bouton X
    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.closeReviewModal();
        });
    }
    
    // Fermer en cliquant à l'extérieur
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            window.closeReviewModal();
        }
    });
    
    // Gérer la soumission du formulaire
    reviewForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ' + (translations[currentLang]?.['booking.sending'] || 'Sending...');
        submitBtn.disabled = true;
        
        try {
            const rating = document.querySelector('input[name="rating"]:checked')?.value;
            if (!rating) {
                alert(translations[currentLang]?.['leave_review.rating_required'] || 'Please select a rating');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                return;
            }
            
            const name = document.getElementById('modalReviewName').value.trim();
            const email = document.getElementById('modalReviewEmail').value.trim();
            const tripDate = document.getElementById('modalReviewTripDate').value;
            const reviewText = document.getElementById('modalReviewText').value.trim();
            
            if (!name || !email || !reviewText) {
                alert(translations[currentLang]?.['leave_review.fields_required'] || 'Please fill in all required fields');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                return;
            }
            
            const reviewData = {
                rating: parseInt(rating),
                name: name,
                email: email,
                tripDate: tripDate || null,
                review: reviewText,
                language: currentLang
            };
            
            const photoInput = document.getElementById('modalReviewPhoto');
            if (photoInput.files && photoInput.files[0]) {
                reviewData.photoName = photoInput.files[0].name;
            }
            
            console.log('Envoi review:', reviewData);
            
            const response = await fetch('http://localhost:3000/api/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(reviewData)
            });
            
            const result = await response.json();
            
            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Server error');
            }
            
            // Afficher le message de succès
            const formContainer = modal.querySelector('.review-form-container');
            const successMsg = document.getElementById('modalReviewSuccess');
            if (formContainer) formContainer.style.display = 'none';
            if (successMsg) successMsg.classList.remove('hidden');
            
            // Réinitialiser le formulaire
            reviewForm.reset();
            
            // Réinitialiser les étoiles
            const stars = document.querySelectorAll('.rating-stars input');
            stars.forEach(star => star.checked = false);
            
            const photoPreview = document.getElementById('modalPhotoPreview');
            if (photoPreview) photoPreview.innerHTML = '';
            
        } catch (error) {
            console.error('Error submitting review:', error);
            alert(translations[currentLang]?.['leave_review.error'] || 'Error submitting review. Please try again.');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
    
    // Gérer l'upload de photo
    const photoInput = document.getElementById('modalReviewPhoto');
    const photoPreview = document.getElementById('modalPhotoPreview');
    
    if (photoInput) {
        photoInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    if (photoPreview) {
                        photoPreview.innerHTML = `<img src="${e.target.result}" alt="Preview" style="max-width: 100%; max-height: 150px; border-radius: 8px; margin-top: 10px;">`;
                    }
                };
                reader.readAsDataURL(file);
            }
        });
    }
    
    console.log('✅ Système de reviews initialisé');
}

// NOTE: Il n'y a PAS de fonction resetRatingStars() séparée
// =====================
// REVIEWS CAROUSEL SYSTEM - VERSION SIMPLIFIÉE
// =====================
let currentSlide = 0;
let autoSlideInterval;
let totalSlides = 0;

function initReviewsCarousel() {
    const slides = document.querySelectorAll('.slide');
    totalSlides = slides.length;
    
    console.log(`🎠 Carrousel initialisé avec ${totalSlides} slides`);
    
    if (totalSlides === 0) {
        console.error('❌ Aucune slide trouvée');
        return;
    }
    
    // Cacher toutes les slides sauf la première
    slides.forEach((slide, index) => {
        if (index === 0) {
            slide.classList.add('active');
            slide.style.display = 'block';
        } else {
            slide.classList.remove('active');
            slide.style.display = 'none';
        }
    });
    
    // Supprimer les anciens contrôles avant d'en ajouter de nouveaux
    const oldNav = document.querySelector('.carousel-nav');
    if (oldNav) oldNav.remove();
    
    const oldIndicators = document.querySelector('.carousel-indicators');
    if (oldIndicators) oldIndicators.remove();
    
    // Ajouter les contrôles
    addNavigationControls();
    addCarouselIndicators();
    
    // Démarrer le défilement automatique
    startAutoSlide();
}
function showSlide(index) {
    const slides = document.querySelectorAll('.slide');
    
    if (index < 0) index = totalSlides - 1;
    if (index >= totalSlides) index = 0;
    
    slides.forEach((slide, i) => {
        if (i === index) {
            slide.classList.add('active');
            slide.style.display = 'block';
        } else {
            slide.classList.remove('active');
            slide.style.display = 'none';
        }
    });
    
    currentSlide = index;
    updateIndicators();
    console.log(`🖼️ Affichage slide ${currentSlide + 1}/${totalSlides}`);
}

function nextSlide() {
    currentSlide = (currentSlide + 1) % totalSlides;
    showSlide(currentSlide);
    resetAutoSlide();
}

function prevSlide() {
    currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
    showSlide(currentSlide);
    resetAutoSlide();
}

function startAutoSlide() {
    if (autoSlideInterval) clearInterval(autoSlideInterval);
    
    if (totalSlides > 1) {
        autoSlideInterval = setInterval(() => {
            nextSlide();
        }, 5000);
        console.log(`▶️ Auto-slide démarré (toutes les 5 secondes)`);
    }
}

function resetAutoSlide() {
    if (autoSlideInterval) {
        clearInterval(autoSlideInterval);
        startAutoSlide();
    }
}

function addNavigationControls() {
    const reviewsSection = document.querySelector('.reviews-section .container');
    if (!reviewsSection) return;
    
    // Supprimer anciens contrôles
    const oldNav = document.querySelector('.carousel-nav');
    if (oldNav) oldNav.remove();
    
    // Créer navigation
    const nav = document.createElement('div');
    nav.className = 'carousel-nav';
    nav.innerHTML = `
        <button class="prev-slide" aria-label="Previous review"><i class="fas fa-chevron-left"></i></button>
        <button class="next-slide" aria-label="Next review"><i class="fas fa-chevron-right"></i></button>
    `;
    
    reviewsSection.appendChild(nav);
    
    // Ajouter événements
    nav.querySelector('.prev-slide').addEventListener('click', prevSlide);
    nav.querySelector('.next-slide').addEventListener('click', nextSlide);
}

function addCarouselIndicators() {
    const reviewsSection = document.querySelector('.reviews-section .container');
    if (!reviewsSection) return;
    
    // Supprimer anciens indicateurs
    const oldIndicators = document.querySelector('.carousel-indicators');
    if (oldIndicators) oldIndicators.remove();
    
    // Créer indicateurs
    const indicators = document.createElement('div');
    indicators.className = 'carousel-indicators';
    reviewsSection.appendChild(indicators);
    
    updateIndicators();
}

function updateIndicators() {
    const indicatorsContainer = document.querySelector('.carousel-indicators');
    if (!indicatorsContainer) return;
    
    if (totalSlides <= 1) {
        indicatorsContainer.innerHTML = '';
        return;
    }
    
    let html = '';
    for (let i = 0; i < totalSlides; i++) {
        html += `<span class="indicator ${i === currentSlide ? 'active' : ''}" data-index="${i}"></span>`;
    }
    
    indicatorsContainer.innerHTML = html;
    
    // Ajouter événements
    indicatorsContainer.querySelectorAll('.indicator').forEach(indicator => {
        indicator.addEventListener('click', function() {
            const index = parseInt(this.dataset.index);
            if (!isNaN(index)) {
                currentSlide = index;
                showSlide(currentSlide);
                resetAutoSlide();
            }
        });
    });
}

async function loadServerReviews() {
    try {
        console.log('📡 Chargement des avis du serveur...');
        const response = await fetch('http://localhost:3000/api/reviews');
        const data = await response.json();
        
        const slider = document.getElementById('slider');
        if (!slider) {
            console.error('❌ Slider non trouvé');
            return;
        }
        
        if (data.success && data.reviews.length > 0) {
            console.log(`✅ ${data.reviews.length} avis chargés`);
            
            // VIDER le slider complètement
            slider.innerHTML = '';
            
            // Ajouter chaque avis comme nouvelle slide
            data.reviews.forEach((review, index) => {
                const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
                
                // Gérer les initiales
                const nameParts = review.name.split(' ');
                const initials = nameParts.length > 1 
                    ? (nameParts[0].charAt(0) + nameParts[1].charAt(0)).toUpperCase()
                    : review.name.substring(0, 2).toUpperCase();
                
                // Formater la date
                const reviewDate = review.trip_date ? 
                    new Date(review.trip_date).toLocaleDateString(currentLang, {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                    }) : 'Recent trip';
                
                const slideHTML = `
                    <div class="slide ${index === 0 ? 'active' : ''}">
                        <div class="review-box">
                            <div class="review-header">
                                <div class="review-avatar">${initials}</div>
                                <div class="review-info">
                                    <h4>${review.name}</h4>
                                    <span class="review-rating">${stars}</span>
                                    <span class="review-date">${reviewDate}</span>
                                </div>
                            </div>
                            <div class="review-text">"${review.review}"</div>
                        </div>
                    </div>
                `;
                
                slider.insertAdjacentHTML('beforeend', slideHTML);
            });
            
            console.log(`✅ ${data.reviews.length} slides ajoutées`);
            
        } else {
            console.log('ℹ️ Aucun avis trouvé sur le serveur, garde les avis par défaut');
            // Ne pas vider le slider, garder les avis par défaut
        }
        
        // Retourner true pour indiquer que le chargement est terminé
        return true;
        
    } catch (error) {
        console.error('❌ Erreur chargement avis:', error);
        return false;
    }
}
// Ajoutez cette fonction temporairement pour déboguer
function debugReviews() {
    console.log('🔍 État actuel du slider:');
    const slider = document.getElementById('slider');
    console.log('  Contenu:', slider.innerHTML);
    console.log('  Nombre de slides:', document.querySelectorAll('.slide').length);
    console.log('  totalSlides variable:', totalSlides);
    console.log('  currentSlide:', currentSlide);
    
    // Tester l'API directement
    fetch('http://localhost:3000/api/reviews')
        .then(r => r.json())
        .then(data => {
            console.log('📊 API response:', data);
        });
}

// Appeler la fonction après 2 secondes
setTimeout(debugReviews, 2000);
// =====================
// PREFILL DESTINATION - VERSION DIRECTE (sans selects)
// =====================
function prefillDestination(destinationName, basePrice) {
    console.log('🚀 Pré-remplissage direct:', destinationName);
    
    // 1. Remplir le champ 'to'
    const toInput = document.getElementById('to');
    if (toInput) {
        toInput.value = destinationName;
        toInput.dataset.selectedValue = destinationName.toLowerCase()
            .replace(/\s+/g, '-')
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        
        // Déclencher les événements
        toInput.dispatchEvent(new Event('input', { bubbles: true }));
        toInput.dispatchEvent(new Event('change', { bubbles: true }));
        
        // Surligner
        toInput.style.backgroundColor = '#e8f0fe';
        toInput.style.borderColor = '#1a73e8';
        setTimeout(() => {
            toInput.style.backgroundColor = '';
            toInput.style.borderColor = '';
        }, 2000);
    }
    
    // 2. Remplir le champ 'from'
    const fromInput = document.getElementById('from');
    if (fromInput) {
        fromInput.value = "Málaga Airport";
        fromInput.dataset.selectedValue = "aeropuerto-malaga";
        fromInput.dispatchEvent(new Event('input', { bubbles: true }));
        fromInput.dispatchEvent(new Event('change', { bubbles: true }));
    }
    
    // 3. Mettre à jour le prix
    setTimeout(() => {
        if (typeof updateEstimatedPriceDisplay === 'function') {
            updateEstimatedPriceDisplay();
        }
        if (typeof updatePriceDisplay === 'function') {
            updatePriceDisplay();
        }
    }, 200);
    
    // 4. Scroll
    setTimeout(() => {
        const form = document.getElementById('reservation');
        if (form) form.scrollIntoView({ behavior: 'smooth' });
    }, 300);
}

window.prefillDestination = prefillDestination;
// =====================
// MAIN INITIALIZATION - UN SEUL LISTENER
// =====================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚖 MLGtransfers.com - Premium Transfer Service');
    console.log('📋 Cities database loaded with', citiesDatabase.length, 'destinations');
    
    if (typeof translations !== 'undefined') {
        updateLanguage(currentLang);
    } else {
        console.error('❌ translations not found! Please check translations.js');
    }
    
    populateCityDropdowns();
    
    const originSelect = document.getElementById('origin');
    const destinationSelect = document.getElementById('destination');
    
    if (originSelect) {
        originSelect.addEventListener('change', function() {
            document.getElementById('from').value = this.options[this.selectedIndex].text;
            document.getElementById('from').dataset.selectedValue = this.value;
            updatePriceDisplay();
            updateEstimatedPriceDisplay();
        });
    }
    
    if (destinationSelect) {
        destinationSelect.addEventListener('change', function() {
            document.getElementById('to').value = this.options[this.selectedIndex].text;
            document.getElementById('to').dataset.selectedValue = this.value;
            updatePriceDisplay();
            updateEstimatedPriceDisplay();
        });
    }
    
    const autocompleteFrom = new Autocomplete('from', 'autocomplete-from');
    const autocompleteTo = new Autocomplete('to', 'autocomplete-to');
    
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const dateInput = document.getElementById('date');
    if (dateInput) {
        dateInput.min = today.toISOString().split('T')[0];
        dateInput.value = tomorrow.toISOString().split('T')[0];
        updateDateTimeFormat();
    }
    
    const timeInput = document.getElementById('time');
    if (timeInput) {
        const nextHour = new Date();
        nextHour.setHours(nextHour.getHours() + 1);
        nextHour.setMinutes(0);
        timeInput.value = nextHour.toTimeString().slice(0, 5);
        timeInput.setAttribute('placeholder', 'HH:MM');
    }
    
    const passengersInput = document.getElementById('passengers');
    if (passengersInput) {
        passengersInput.setAttribute('placeholder', 'e.g., 2');
    }
    
    const inputsToWatch = ['from', 'to', 'passengers', 'tripType'];
    inputsToWatch.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('change', updateEstimatedPriceDisplay);
            element.addEventListener('blur', updateEstimatedPriceDisplay);
            if (id === 'passengers') {
                element.addEventListener('input', updateEstimatedPriceDisplay);
            }
        }
    });
    
    setTimeout(updateEstimatedPriceDisplay, 500);
    
    const languageSelect = document.getElementById('languageSelect');
    if (languageSelect) {
        languageSelect.value = currentLang;
        
        languageSelect.addEventListener('change', function() {
            updateLanguage(this.value);
        });
    }
    
    const fromInput = document.getElementById('from');
    const toInput = document.getElementById('to');
    const tripTypeSelect = document.getElementById('tripType');
    
    if (fromInput) {
        fromInput.addEventListener('change', updatePriceDisplay);
        fromInput.addEventListener('blur', updatePriceDisplay);
    }
    
    if (toInput) {
        toInput.addEventListener('change', updatePriceDisplay);
        toInput.addEventListener('blur', updatePriceDisplay);
    }
    
    if (passengersInput) {
        passengersInput.addEventListener('input', updatePriceDisplay);
        passengersInput.addEventListener('change', updatePriceDisplay);
    }
    
    if (tripTypeSelect) {
        tripTypeSelect.addEventListener('change', updatePriceDisplay);
    }
    
    setTimeout(updatePriceDisplay, 500);
    
    const phoneInput = document.getElementById('clientPhone');
    if (phoneInput) {
        setupPhoneInputWithFlag(phoneInput);
        setupPhoneInputEvents(phoneInput);
    }
    
    setupRealtimeValidation();
   initReviewSystem();

// D'abord charger les avis du serveur, PUIS initialiser le carrousel
loadServerReviews().then(() => {
    // Initialiser le carrousel des avis APRÈS le chargement
    initReviewsCarousel();
});

// Mettre à jour le carrousel quand la langue change
if (languageSelect) {
    languageSelect.addEventListener('change', function() {
        setTimeout(() => {
            loadServerReviews().then(() => {
                // Réinitialiser le carrousel après rechargement
                initReviewsCarousel();
            });
        }, 500);
    });
}
    
    const quickForm = document.getElementById('quickForm');
    const detailsSection = document.getElementById('bookingDetails');
    
    if (quickForm) {
        quickForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!validateForm()) {
                return;
            }
            
            const from = document.getElementById('from');
            const to = document.getElementById('to');
            const passengers = document.getElementById('passengers').value;
            const tripType = document.getElementById('tripType').value;
            const date = document.getElementById('date').value;
            const time = document.getElementById('time').value;
            
            document.getElementById('sFrom').textContent = from.value;
            document.getElementById('sTo').textContent = to.value;
            document.getElementById('sPassengers').textContent = passengers;
            document.getElementById('sTrip').textContent = tripType === 'oneway' ? 
                (translations[currentLang]?.['booking.oneway'] || 'One Way') : 
                (translations[currentLang]?.['booking.round'] || 'Round Trip');
            
            const dateObj = new Date(date);
            const dateFormatted = dateObj.toLocaleDateString(currentLang, {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            document.getElementById('sDate').textContent = dateFormatted;
            document.getElementById('sTime').textContent = time;
            
            const price = calculatePrice(from.dataset.selectedValue, to.dataset.selectedValue, passengers, tripType);
            document.getElementById('price').textContent = price;
            
            if (detailsSection) {
                detailsSection.classList.remove('hidden');
                
                setTimeout(() => {
                    detailsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 300);
            }
        });
    }
    
    const detailsForm = document.getElementById('detailsForm');
    if (detailsForm) {
        detailsForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            if (!validateDetailedForm()) {
                const firstError = document.querySelector('.form-control.error');
                if (firstError) {
                    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    firstError.focus();
                }
                
                showNotification(
                    translations[currentLang]?.['validation.form.incomplete'] || 'Please fill in all required fields correctly',
                    'error'
                );
                return;
            }
            
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            
            submitBtn.textContent = translations[currentLang]?.['booking.sending'] || 'Sending...';
            submitBtn.disabled = true;
            
            try {
                const bookingData = {
                    name: document.getElementById('clientName').value.trim(),
                    email: document.getElementById('clientEmail').value.trim(),
                    phone: document.getElementById('clientPhone').value.trim(),
                    from: document.getElementById('sFrom').textContent,
                    to: document.getElementById('sTo').textContent,
                    date: document.getElementById('sDate').textContent,
                    time: document.getElementById('sTime').textContent,
                    passengers: parseInt(document.getElementById('sPassengers').textContent) || 1,
                    tripType: document.getElementById('sTrip').textContent,
                    price: parseFloat(document.getElementById('price').textContent) || 0,
                    address: document.getElementById('address').value.trim() || '',
                    departureAddress: document.getElementById('departureAddress').value.trim() || '',
                    flight: document.getElementById('flight').value.trim() || '',
                    childSeat: document.getElementById('childSeat').value || 'No',
                    message: document.getElementById('message').value.trim() || '',
                    language: currentLang
                };
                
                console.log('Sending booking data:', bookingData);
                
                const response = await fetch(API_URL, {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(bookingData)
                });
                
                const contentType = response.headers.get('content-type');
                if (!contentType || !contentType.includes('application/json')) {
                    const text = await response.text();
                    console.error('Non-JSON response:', text);
                    throw new Error(`Server error: ${response.status}`);
                }
                
                const result = await response.json();
                
                if (!response.ok) {
                    throw new Error(result.message || `Server error: ${response.status}`);
                }
                
                if (!result.success) {
                    throw new Error(result.message || 'Booking failed');
                }
                
                showNotification(
                    result.message || translations[currentLang]?.['booking.confirmed'] || '✅ Booking confirmed! We will contact you shortly.',
                    'success',
                    result.bookingId
                );
                
                detailsForm.reset();
                if (quickForm) quickForm.reset();
                
                ['from', 'to'].forEach(id => {
                    const input = document.getElementById(id);
                    if (input) {
                        input.value = '';
                        input.dataset.selectedValue = '';
                        input.dataset.selectedType = '';
                    }
                });
                
                if (detailsSection) {
                    detailsSection.classList.add('hidden');
                }
                
                resetDateTime();
                
                window.scrollTo({ top: 0, behavior: 'smooth' });
                
            } catch (error) {
                console.error('Booking error:', error);
                showNotification(
                    `❌ ${translations[currentLang]?.['booking.error'] || 'Error'}: ${error.message}`,
                    'error'
                );
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
    
    const btnBook = document.getElementById('btnBook');
    if (btnBook) {
        btnBook.addEventListener('click', function(e) {
            e.preventDefault();
            document.getElementById('reservation').scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        });
    }
    
    function resetDateTime() {
        const dateInput = document.getElementById('date');
        if (dateInput) {
            const newTomorrow = new Date();
            newTomorrow.setDate(newTomorrow.getDate() + 1);
            dateInput.value = newTomorrow.toISOString().split('T')[0];
        }
        
        const timeInput = document.getElementById('time');
        if (timeInput) {
            const newNextHour = new Date();
            newNextHour.setHours(newNextHour.getHours() + 1);
            newNextHour.setMinutes(0);
            timeInput.value = newNextHour.toTimeString().slice(0, 5);
        }
    }
    
    function showNotification(message, type = 'info', bookingId = null) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4CAF50' : 
                         type === 'error' ? '#f44336' : '#2196F3'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            max-width: 400px;
            z-index: 9999;
            animation: slideIn 0.3s ease;
        `;
        
        let content = `<strong>${type === 'success' ? '🎉 Success!' : 
                                   type === 'error' ? '⚠️ Error' : 'ℹ️ Info'}</strong><br>${message}`;
        
        if (bookingId) {
            content += `<br><small>Reference: #${bookingId}</small>`;
        }
        
        notification.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 15px;">
                <div>${content}</div>
                <button style="background: none; border: none; color: white; font-size: 20px; cursor: pointer;">×</button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        notification.querySelector('button').addEventListener('click', () => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        });
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        .form-control.error {
            border-color: #f44336 !important;
            background-color: #fff5f5;
        }
        
        .field-error {
            color: #f44336;
            font-size: 12px;
            margin-top: 5px;
            padding-left: 5px;
            animation: fadeIn 0.3s ease;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-5px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        body.rtl {
            text-align: right;
        }
        
        body.rtl .form-control {
            text-align: right;
        }
        
        body.rtl .autocomplete-dropdown {
            text-align: right;
        }
        
        body.rtl .checkbox label {
            direction: rtl;
        }
        
        ::placeholder {
            color: #999;
            opacity: 0.7;
        }
        
        .autocomplete-item {
            padding: 10px 15px;
            cursor: pointer;
            border-bottom: 1px solid #eee;
            transition: background-color 0.2s;
        }
        
        .autocomplete-item:hover {
            background-color: #f8f9fa;
        }
        
        .autocomplete-item.selected {
            background-color: #e8f0fe;
        }
        
        .autocomplete-dropdown {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border: 1px solid #ddd;
            border-top: none;
            border-radius: 0 0 8px 8px;
            max-height: 300px;
            overflow-y: auto;
            z-index: 1000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        
        optgroup {
            font-weight: bold;
            color: #1a2b49;
            background-color: #e8f4f8;
        }
        
        optgroup option {
            font-weight: normal;
            color: #333;
        }
        
        .phone-input-wrapper .phone-flag-icon {
            transition: all 0.2s ease;
            filter: drop-shadow(0 2px 2px rgba(0,0,0,0.1));
        }
        
        .phone-input-wrapper .phone-flag-icon:hover {
            transform: translateY(-50%) scale(1.1);
        }
        
        .phone-input-wrapper input#clientPhone {
            padding-left: 45px !important;
            background-image: none !important;
        }
        
        @keyframes flagPop {
            0% { transform: translateY(-50%) scale(0.8); opacity: 0.5; }
            100% { transform: translateY(-50%) scale(1); opacity: 1; }
        }
        
        .phone-flag-icon {
            animation: flagPop 0.2s ease;
        }

        /* Carousel Navigation */
        .carousel-nav {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin: 30px 0 20px;
        }

        .carousel-nav button {
            width: 45px;
            height: 45px;
            border-radius: 50%;
            border: 2px solid #e0e0e0;
            background: white;
            color: #555;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 18px;
        }

        .carousel-nav button:hover {
            background: #1a73e8;
            border-color: #1a73e8;
            color: white;
            transform: scale(1.1);
        }

        .carousel-indicators {
            display: flex;
            justify-content: center;
            gap: 10px;
            margin-top: 20px;
        }

        .indicator {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background: #ddd;
            cursor: pointer;
            transition: all 0.3s ease;
        }

        .indicator.active {
            width: 30px;
            border-radius: 10px;
            background: #1a73e8;
        }

        .indicator:hover {
            background: #999;
        }
    `;
    document.head.appendChild(style);
    // =====================
// PREFILL FROM URL PARAMETERS - AJOUTER ICI
// =====================
(function() {
    // Récupérer les paramètres de l'URL
    const urlParams = new URLSearchParams(window.location.search);
    const destParam = urlParams.get('destination');
    const priceParam = urlParams.get('price');
    
    console.log('🔍 URL Parameters:', { destination: destParam, price: priceParam });
    
    if (destParam) {
        console.log('🎯 Destination trouvée dans URL:', destParam);
        
        // Attendre que le DOM soit prêt
        setTimeout(function() {
            // 1. Trouver et sélectionner la destination
            const destSelect = document.getElementById('destination');
            if (destSelect) {
                let found = false;
                for (let i = 0; i < destSelect.options.length; i++) {
                    const option = destSelect.options[i];
                    // Comparer avec la valeur ou le texte
                    if (option.value === destParam || 
                        option.text.toLowerCase().includes(destParam.toLowerCase())) {
                        destSelect.selectedIndex = i;
                        destSelect.dispatchEvent(new Event('change', { bubbles: true }));
                        console.log('✅ Destination sélectionnée:', option.text);
                        found = true;
                        break;
                    }
                }
                
                if (!found) {
                    console.warn('⚠️ Destination non trouvée dans le select');
                    // Fallback : utiliser la fonction prefillDestination
                    if (typeof prefillDestination === 'function') {
                        prefillDestination(destParam, priceParam || 0);
                    }
                }
            } else {
                // Fallback si le select n'existe pas
                if (typeof prefillDestination === 'function') {
                    prefillDestination(destParam, priceParam || 0);
                }
            }
            
            // 2. Définir l'origine sur l'aéroport de Málaga
            const originSelect = document.getElementById('origin');
            if (originSelect) {
                for (let i = 0; i < originSelect.options.length; i++) {
                    if (originSelect.options[i].value === 'aeropuerto-malaga') {
                        originSelect.selectedIndex = i;
                        originSelect.dispatchEvent(new Event('change', { bubbles: true }));
                        console.log('✅ Origine définie sur aéroport');
                        break;
                    }
                }
            }
            
            // 3. Mettre à jour le prix
            setTimeout(function() {
                if (typeof updateEstimatedPriceDisplay === 'function') {
                    updateEstimatedPriceDisplay();
                }
                if (typeof updatePriceDisplay === 'function') {
                    updatePriceDisplay();
                }
            }, 200);
            
        }, 300);
    }
})();
});
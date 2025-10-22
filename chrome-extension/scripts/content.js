console.log('🚀 LinkedIn Automator: Smart Autofill Extension loaded');

class SmartAutofillBot {
    constructor() {
        this.API_URL = 'http://localhost:5000/api';
        this.userProfile = {};
        this.commonAnswers = {};
        this.naukriProfile = {};
        this.detectedPlatform = this.detectPlatform();
        this.detectedForms = [];
        this.isProcessing = false;
        this.init();
    }

    detectPlatform() {
        const hostname = window.location.hostname;
        if (hostname.includes('linkedin.com')) return 'linkedin';
        if (hostname.includes('naukri.com')) return 'naukri';
        if (hostname.includes('greenhouse.io')) return 'greenhouse';
        if (hostname.includes('lever.co')) return 'lever';
        if (hostname.includes('workday.com') || hostname.includes('myworkdayjobs.com')) return 'workday';
        if (hostname.includes('jobvite.com')) return 'jobvite';
        if (hostname.includes('indeed.com')) return 'indeed';
        if (hostname.includes('glassdoor.com')) return 'glassdoor';
        if (hostname.includes('monster.com')) return 'monster';
        if (hostname.includes('careerbuilder.com')) return 'careerbuilder';
        return 'unknown';
    }

    async init() {
        await this.loadUserProfile();
        await this.loadCommonAnswers();
        await this.loadNaukriProfile();

        this.autoDetectForms();
        this.addFloatingPanel();
        this.observeFormChanges();
        this.highlightEmptyFields();

        if (this.detectedPlatform === 'naukri') {
            this.initNaukriFeatures();
        } else if (this.detectedPlatform === 'linkedin') {
            this.initLinkedInFeatures();
        }

        this.initSmartFieldMatching();
    }

    autoDetectForms() {
        console.log('🔍 Auto-detecting application forms...');
        this.scanForApplicationForms();

        const observer = new MutationObserver(() => {
            this.scanForApplicationForms();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    scanForApplicationForms() {
        const formSelectors = [
            'form[id*="apply"]',
            'form[id*="application"]',
            'form[class*="apply"]',
            'form[class*="application"]',
            'div[id*="apply"]',
            'div[class*="apply-form"]',
            '.jobs-easy-apply-content',
            '.application-form',
            '[data-test*="apply"]',
            '.job-apply-form',
            '#resume-upload-form'
        ];

        const forms = [];
        formSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
                const inputs = el.querySelectorAll('input, textarea, select');
                if (inputs.length > 0 && !this.detectedForms.includes(el)) {
                    forms.push(el);
                    this.detectedForms.push(el);
                }
            });
        });

        if (forms.length > 0) {
            console.log(`✅ Detected ${forms.length} application form(s)`);
            this.showNotification(`Detected ${forms.length} application form(s) - Ready to autofill!`, 'success');
            this.highlightDetectedForms(forms);
        }

        return forms;
    }

    highlightDetectedForms(forms) {
        forms.forEach(form => {
            form.style.outline = '3px solid #10b981';
            form.style.outlineOffset = '4px';
            form.style.borderRadius = '8px';

            const badge = document.createElement('div');
            badge.innerHTML = '⚡ Autofill Ready';
            badge.style.cssText = `
        position: absolute;
        top: -12px;
        right: 20px;
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
        padding: 6px 12px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: bold;
        box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        z-index: 999998;
      `;

            if (form.style.position !== 'relative' && form.style.position !== 'absolute') {
                form.style.position = 'relative';
            }

            form.appendChild(badge);

            setTimeout(() => {
                form.style.outline = '';
                form.style.outlineOffset = '';
                badge.remove();
            }, 5000);
        });
    }

    async quickFillAll() {
        console.log('⚡ Quick fill initiated...');
        const startTime = Date.now();
        let filledCount = 0;

        const inputs = document.querySelectorAll('input, textarea, select');

        const fillPromises = Array.from(inputs).map(async (input) => {
            if (input.value || input.offsetParent === null) return false;

            const filled = await this.autofillField(input);
            if (filled) filledCount++;
            return filled;
        });

        await Promise.all(fillPromises);

        const endTime = Date.now();
        const duration = ((endTime - startTime) / 1000).toFixed(2);

        chrome.storage.local.get(['stats'], (result) => {
            const stats = result.stats || { formsAutofilled: 0, fieldsAutofilled: 0 };
            stats.formsAutofilled += 1;
            stats.fieldsAutofilled += filledCount;
            chrome.storage.local.set({ stats });
        });

        this.showNotification(`✅ Filled ${filledCount} fields in ${duration} seconds!`, 'success');
        this.highlightEmptyFields();

        return { filledCount, duration };
    }

    initSmartFieldMatching() {
        this.fieldMatchingRules = {
            name: {
                patterns: ['name', 'full name', 'firstname', 'lastname', 'applicant name'],
                priority: 10,
                getValue: () => this.userProfile.fullName
            },
            firstName: {
                patterns: ['first name', 'firstname', 'fname', 'given name'],
                priority: 9,
                getValue: () => this.userProfile.fullName ? this.userProfile.fullName.split(' ')[0] : ''
            },
            lastName: {
                patterns: ['last name', 'lastname', 'lname', 'surname', 'family name'],
                priority: 9,
                getValue: () => this.userProfile.fullName ? this.userProfile.fullName.split(' ').slice(1).join(' ') : ''
            },
            email: {
                patterns: ['email', 'e-mail', 'mail', 'email address'],
                priority: 10,
                getValue: () => this.userProfile.email
            },
            phone: {
                patterns: ['phone', 'mobile', 'telephone', 'contact', 'phone number', 'mobile number'],
                priority: 10,
                getValue: () => this.userProfile.phone
            },
            address: {
                patterns: ['address', 'street', 'street address', 'address line'],
                priority: 8,
                getValue: () => this.userProfile.address
            },
            city: {
                patterns: ['city', 'town'],
                priority: 8,
                getValue: () => this.userProfile.city
            },
            state: {
                patterns: ['state', 'province', 'region'],
                priority: 8,
                getValue: () => this.userProfile.state
            },
            zipCode: {
                patterns: ['zip', 'postal', 'pincode', 'pin code', 'zip code', 'postal code'],
                priority: 8,
                getValue: () => this.userProfile.zipCode
            },
            country: {
                patterns: ['country', 'nation'],
                priority: 8,
                getValue: () => this.userProfile.country
            },
            linkedin: {
                patterns: ['linkedin', 'linkedin url', 'linkedin profile'],
                priority: 7,
                getValue: () => this.userProfile.linkedinUrl
            },
            portfolio: {
                patterns: ['portfolio', 'website', 'personal website', 'portfolio url'],
                priority: 7,
                getValue: () => this.userProfile.portfolioUrl
            },
            github: {
                patterns: ['github', 'github url', 'github profile'],
                priority: 7,
                getValue: () => this.userProfile.githubUrl
            },
            currentDesignation: {
                patterns: ['current designation', 'current title', 'current role', 'present designation'],
                priority: 9,
                getValue: () => this.naukriProfile.currentDesignation
            },
            currentCompany: {
                patterns: ['current company', 'current employer', 'present company'],
                priority: 9,
                getValue: () => this.naukriProfile.currentCompany
            },
            currentSalary: {
                patterns: ['current salary', 'current ctc', 'present salary'],
                priority: 8,
                getValue: () => this.naukriProfile.currentSalary
            },
            expectedSalary: {
                patterns: ['expected salary', 'expected ctc', 'desired salary'],
                priority: 8,
                getValue: () => this.naukriProfile.expectedSalary
            },
            experience: {
                patterns: ['total experience', 'years of experience', 'experience'],
                priority: 9,
                getValue: () => this.naukriProfile.totalExperience
            },
            noticePeriod: {
                patterns: ['notice period', 'notice', 'joining period', 'availability'],
                priority: 8,
                getValue: () => this.naukriProfile.noticePeriod
            },
            currentLocation: {
                patterns: ['current location', 'present location'],
                priority: 8,
                getValue: () => this.naukriProfile.currentLocation
            },
            preferredLocation: {
                patterns: ['preferred location', 'desired location'],
                priority: 7,
                getValue: () => this.naukriProfile.preferredLocation
            },
            keySkills: {
                patterns: ['key skills', 'skills', 'technical skills'],
                priority: 8,
                getValue: () => this.naukriProfile.keySkills
            },
            workAuthorization: {
                patterns: ['work authorization', 'authorized to work', 'work permit', 'visa status'],
                priority: 7,
                getValue: () => this.commonAnswers.workAuthorization
            },
            sponsorship: {
                patterns: ['sponsorship', 'require sponsorship', 'visa sponsorship'],
                priority: 7,
                getValue: () => this.commonAnswers.sponsorship
            },
            relocation: {
                patterns: ['willing to relocate', 'relocation', 'relocate'],
                priority: 6,
                getValue: () => this.commonAnswers.relocation
            },
            remote: {
                patterns: ['remote work', 'work remotely', 'remote position'],
                priority: 6,
                getValue: () => this.commonAnswers.remoteWork
            },
            startDate: {
                patterns: ['start date', 'available to start', 'joining date', 'when can you start'],
                priority: 7,
                getValue: () => this.commonAnswers.startDate
            },
            coverLetter: {
                patterns: ['cover letter', 'letter of intent', 'application letter'],
                priority: 5,
                getValue: () => this.commonAnswers.coverLetter
            },
            whyInterested: {
                patterns: ['why interested', 'why join', 'why this company', 'why this role'],
                priority: 5,
                getValue: () => this.commonAnswers.whyInterested
            }
        };
    }

    smartMatchField(input) {
        const id = input.id?.toLowerCase() || '';
        const name = input.name?.toLowerCase() || '';
        const placeholder = input.placeholder?.toLowerCase() || '';
        const label = this.getFieldLabel(input)?.toLowerCase() || '';
        const ariaLabel = input.getAttribute('aria-label')?.toLowerCase() || '';
        const combined = `${id} ${name} ${placeholder} ${label} ${ariaLabel}`;

        let bestMatch = null;
        let highestScore = 0;

        for (const [fieldKey, rule] of Object.entries(this.fieldMatchingRules)) {
            let score = 0;

            for (const pattern of rule.patterns) {
                if (combined.includes(pattern)) {
                    if (id.includes(pattern) || name.includes(pattern)) {
                        score += rule.priority * 2;
                    } else if (placeholder.includes(pattern) || label.includes(pattern)) {
                        score += rule.priority * 1.5;
                    } else if (ariaLabel.includes(pattern)) {
                        score += rule.priority;
                    } else {
                        score += rule.priority * 0.5;
                    }
                }
            }

            if (score > highestScore) {
                highestScore = score;
                bestMatch = rule;
            }
        }

        return bestMatch;
    }

    async autofillField(input) {
        const type = input.type?.toLowerCase();
        const matchedRule = this.smartMatchField(input);

        if (matchedRule) {
            const value = matchedRule.getValue();

            if (value) {
                if (type === 'checkbox' || type === 'radio') {
                    if (value.toLowerCase().includes('yes')) {
                        input.click();
                    }
                } else if (input.tagName === 'SELECT') {
                    const options = Array.from(input.options);
                    const match = options.find(opt =>
                        opt.text.toLowerCase().includes(value.toLowerCase()) ||
                        value.toLowerCase().includes(opt.text.toLowerCase())
                    );
                    if (match) {
                        input.value = match.value;
                        input.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                } else {
                    input.value = value;
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    input.dispatchEvent(new Event('change', { bubbles: true }));
                    input.dispatchEvent(new Event('blur', { bubbles: true }));
                }

                input.style.border = '2px solid #10b981';
                input.style.boxShadow = '0 0 5px rgba(16, 185, 129, 0.3)';
                input.classList.remove('autofill-highlight');
                input.classList.add('autofill-filled');

                return true;
            }
        }

        return false;
    }

    async loadUserProfile() {
        return new Promise((resolve) => {
            chrome.storage.local.get(['userProfile'], (result) => {
                this.userProfile = result.userProfile || {
                    fullName: '',
                    email: '',
                    phone: '',
                    address: '',
                    city: '',
                    state: '',
                    zipCode: '',
                    country: '',
                    linkedinUrl: '',
                    portfolioUrl: '',
                    githubUrl: ''
                };
                resolve();
            });
        });
    }

    async loadCommonAnswers() {
        return new Promise((resolve) => {
            chrome.storage.local.get(['commonAnswers'], (result) => {
                this.commonAnswers = result.commonAnswers || {
                    workAuthorization: 'Yes, I am authorized to work in this country',
                    sponsorship: 'No, I do not require sponsorship',
                    relocation: 'Yes, I am willing to relocate',
                    remoteWork: 'Yes, I am open to remote work',
                    startDate: 'I can start within 2 weeks',
                    salary: '',
                    noticePeriod: '2 weeks',
                    currentlyEmployed: 'Yes',
                    coverLetter: '',
                    whyInterested: '',
                    referral: 'No'
                };
                resolve();
            });
        });
    }

    async loadNaukriProfile() {
        return new Promise((resolve) => {
            chrome.storage.local.get(['naukriProfile'], (result) => {
                this.naukriProfile = result.naukriProfile || {
                    currentDesignation: '',
                    currentCompany: '',
                    currentSalary: '',
                    expectedSalary: '',
                    totalExperience: '',
                    noticePeriod: '15 days',
                    currentLocation: '',
                    preferredLocation: '',
                    keySkills: ''
                };
                resolve();
            });
        });
    }

    initLinkedInFeatures() {
        console.log('💼 LinkedIn detected - Initializing LinkedIn features');
        this.detectLinkedInEasyApply();
    }

    detectLinkedInEasyApply() {
        const easyApplyButtons = document.querySelectorAll(
            'button.jobs-apply-button, button[aria-label*="Easy Apply"]'
        );

        easyApplyButtons.forEach(button => {
            if (button.textContent.includes('Easy Apply')) {
                button.style.border = '2px solid #10b981';
                button.style.boxShadow = '0 0 10px rgba(16, 185, 129, 0.5)';
            }
        });
    }

    initNaukriFeatures() {
        console.log('🇮🇳 Naukri.com detected - Initializing India-specific features');
        this.detectNaukriQuickApply();
        this.observeNaukriModals();
    }

    detectNaukriQuickApply() {
        const quickApplyButtons = document.querySelectorAll(
            '.apply-button, .applyButton, button[title*="Apply"], .btn-apply'
        );

        quickApplyButtons.forEach(button => {
            if (button.textContent.toLowerCase().includes('apply')) {
                button.style.border = '2px solid #FFA500';
                button.style.boxShadow = '0 0 10px rgba(255, 165, 0, 0.5)';
            }
        });
    }

    observeNaukriModals() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) {
                        if (node.classList?.contains('modal') ||
                            node.classList?.contains('drawer') ||
                            node.id?.includes('apply')) {
                            setTimeout(() => {
                                this.highlightEmptyFields();
                                this.scanForAutofillableFields();
                            }, 500);
                        }
                    }
                });
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    observeFormChanges() {
        const observer = new MutationObserver(() => {
            this.highlightEmptyFields();
            this.scanForAutofillableFields();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    highlightEmptyFields() {
        const inputs = document.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="image"]), textarea, select');

        inputs.forEach(input => {
            if (!input.value && input.offsetParent !== null) {
                if (!input.classList.contains('autofill-highlight')) {
                    input.style.border = '2px solid #FFA500';
                    input.style.boxShadow = '0 0 5px rgba(255, 165, 0, 0.3)';
                    input.classList.add('autofill-highlight');
                }
            } else if (input.value) {
                input.style.border = '';
                input.style.boxShadow = '';
                input.classList.remove('autofill-highlight');
            }
        });
    }

    scanForAutofillableFields() {
        const inputs = document.querySelectorAll('input, textarea, select');
        let autofillableCount = 0;

        inputs.forEach(input => {
            const matchedRule = this.smartMatchField(input);
            if (matchedRule && !input.value) {
                autofillableCount++;
            }
        });

        this.updatePanelStats(autofillableCount);
    }

    getFieldLabel(input) {
        const label = input.labels?.[0]?.textContent ||
            document.querySelector(`label[for="${input.id}"]`)?.textContent ||
            input.closest('label')?.textContent ||
            input.closest('.form-group')?.querySelector('label')?.textContent ||
            input.closest('.field')?.querySelector('label')?.textContent ||
            input.closest('.form-field')?.querySelector('label')?.textContent ||
            input.closest('div[class*="field"]')?.querySelector('label')?.textContent;
        return label;
    }

    async autofillAll() {
        return await this.quickFillAll();
    }

    addFloatingPanel() {
        const existing = document.getElementById('smart-autofill-panel');
        if (existing) existing.remove();

        const panel = document.createElement('div');
        panel.id = 'smart-autofill-panel';
        panel.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 340px;
      background: white;
      border: 3px solid #0a66c2;
      border-radius: 16px;
      padding: 0;
      box-shadow: 0 10px 40px rgba(0,0,0,0.25);
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      overflow: hidden;
    `;

        const platformEmojis = {
            linkedin: '💼',
            naukri: '🇮🇳',
            greenhouse: '🌱',
            lever: '⚙️',
            workday: '📅',
            jobvite: '🎯',
            indeed: '🔵',
            glassdoor: '🏢',
            monster: '👹',
            careerbuilder: '🏗️',
            unknown: '🌐'
        };

        const platformColors = {
            linkedin: 'linear-gradient(135deg, #0a66c2, #004182)',
            naukri: 'linear-gradient(135deg, #FF6B6B, #FF4757)',
            greenhouse: 'linear-gradient(135deg, #10b981, #059669)',
            lever: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
            workday: 'linear-gradient(135deg, #f59e0b, #d97706)',
            jobvite: 'linear-gradient(135deg, #3b82f6, #2563eb)',
            indeed: 'linear-gradient(135deg, #2164f3, #0d47a1)',
            glassdoor: 'linear-gradient(135deg, #0caa41, #097e31)',
            monster: 'linear-gradient(135deg, #6c2eb9, #4b1f7f)',
            careerbuilder: 'linear-gradient(135deg, #f26522, #d4571a)',
            unknown: 'linear-gradient(135deg, #6b7280, #4b5563)'
        };

        panel.innerHTML = `
      <div style="background: ${platformColors[this.detectedPlatform]}; padding: 16px; color: white;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h3 style="margin: 0; font-size: 16px; display: flex; align-items: center; gap: 8px;">
            ${platformEmojis[this.detectedPlatform]} Smart Autofill
          </h3>
          <button id="close-panel" style="background: rgba(255,255,255,0.2); border: none; border-radius: 50%; width: 28px; height: 28px; font-size: 18px; cursor: pointer; color: white;">✕</button>
        </div>
        <div style="margin-top: 8px; font-size: 12px; opacity: 0.9;">
          Platform: <span style="font-weight: bold; text-transform: capitalize;">${this.detectedPlatform}</span>
        </div>
      </div>

      <div style="padding: 16px;">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px;">
          <div style="padding: 12px; background: linear-gradient(135deg, #d1fae5, #a7f3d0); border-radius: 10px; text-align: center;">
            <div style="font-size: 24px; font-weight: bold; color: #059669;" id="autofillable-count">0</div>
            <div style="font-size: 11px; color: #047857; margin-top: 4px; font-weight: 600;">Can Autofill</div>
          </div>
          <div style="padding: 12px; background: linear-gradient(135deg, #fef3c7, #fde68a); border-radius: 10px; text-align: center;">
            <div style="font-size: 24px; font-weight: bold; color: #d97706;" id="empty-count">0</div>
            <div style="font-size: 11px; color: #b45309; margin-top: 4px; font-weight: 600;">Empty Fields</div>
          </div>
        </div>

        <div style="background: linear-gradient(135deg, #eff6ff, #dbeafe); padding: 12px; border-radius: 10px; margin-bottom: 12px; border: 1px solid #bfdbfe;">
          <div style="font-size: 11px; font-weight: 600; color: #1e40af; margin-bottom: 8px;">✨ Powered Features:</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 10px; color: #1e40af;">
            <div style="display: flex; align-items: center; gap: 4px;">
              <span style="color: #10b981;">✓</span> Auto-detect forms
            </div>
            <div style="display: flex; align-items: center; gap: 4px;">
              <span style="color: #10b981;">✓</span> Fill in seconds
            </div>
            <div style="display: flex; align-items: center; gap: 4px;">
              <span style="color: #10b981;">✓</span> 15+ platforms
            </div>
            <div style="display: flex; align-items: center; gap: 4px;">
              <span style="color: #10b981;">✓</span> Smart matching
            </div>
          </div>
        </div>

        <button id="autofill-all-btn" style="
          width: 100%;
          padding: 14px;
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          margin-bottom: 8px;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
          transition: all 0.3s;
        ">
          ⚡ Autofill All Fields
        </button>

        <button id="settings-btn" style="
          width: 100%;
          padding: 12px;
          background: white;
          color: #0a66c2;
          border: 2px solid #0a66c2;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          margin-bottom: 8px;
        ">
          ⚙️ Configure Profile
        </button>

        <button id="scan-btn" style="
          width: 100%;
          padding: 12px;
          background: #f3f6f8;
          color: #0a66c2;
          border: 1px solid #ddd;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        ">
          🔍 Scan Form
        </button>
      </div>
    `;

        document.body.appendChild(panel);

        document.getElementById('close-panel').addEventListener('click', () => panel.remove());
        document.getElementById('autofill-all-btn').addEventListener('click', () => this.autofillAll());
        document.getElementById('settings-btn').addEventListener('click', () => {
            chrome.runtime.sendMessage({ action: 'openSettings' });
        });
        document.getElementById('scan-btn').addEventListener('click', () => this.scanAndHighlight());

        this.scanForAutofillableFields();
    }

    updatePanelStats(autofillableCount) {
        const autofillableEl = document.getElementById('autofillable-count');
        const emptyEl = document.getElementById('empty-count');

        if (autofillableEl) autofillableEl.textContent = autofillableCount;

        if (emptyEl) {
            const allInputs = document.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"]), textarea, select');
            const emptyCount = Array.from(allInputs).filter(i => !i.value && i.offsetParent !== null).length;
            emptyEl.textContent = emptyCount;
        }
    }

    scanAndHighlight() {
        this.highlightEmptyFields();
        this.scanForAutofillableFields();
        this.autoDetectForms();
        this.showNotification('✅ Form scanned! Orange = can autofill, Green = filled', 'info');
    }

    showNotification(message, type = 'info') {
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#3b82f6'
        };

        const notification = document.createElement('div');
        notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${colors[type]};
      color: white;
      padding: 16px 24px;
      border-radius: 10px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.2);
      z-index: 10000000;
      font-size: 14px;
      font-weight: 600;
      max-width: 320px;
      animation: slideIn 0.3s ease;
    `;
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 4000);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize the bot
const bot = new SmartAutofillBot();

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(400px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(400px); opacity: 0; }
  }
  .autofill-filled {
    animation: fillSuccess 0.5s ease;
  }
  @keyframes fillSuccess {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.02); }
  }
`;
document.head.appendChild(style);

// Listen for messages from the extension
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'autofillAll') {
        bot.autofillAll().then(sendResponse);
        return true;
    } else if (request.action === 'updateProfile') {
        bot.userProfile = request.profile;
        bot.showNotification('Profile updated!', 'success');
        sendResponse({ success: true });
    } else if (request.action === 'updateNaukriProfile') {
        bot.naukriProfile = request.profile;
        bot.showNotification('Naukri profile updated!', 'success');
        sendResponse({ success: true });
    } else if (request.action === 'scanForm') {
        bot.scanAndHighlight();
        sendResponse({ success: true });
    }
});
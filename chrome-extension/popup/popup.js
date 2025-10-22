// Tab switching
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        document.querySelectorAll('.tab-content').forEach(c => c.style.display = 'none');
        document.getElementById(`${tab.dataset.tab}-tab`).style.display = 'block';
    });
});

// Load saved data
chrome.storage.local.get(['userProfile', 'commonAnswers', 'stats'], (result) => {
    // Load profile
    if (result.userProfile) {
        const profile = result.userProfile;
        document.getElementById('fullName').value = profile.fullName || '';
        document.getElementById('email').value = profile.email || '';
        document.getElementById('phone').value = profile.phone || '';
        document.getElementById('address').value = profile.address || '';
        document.getElementById('city').value = profile.city || '';
        document.getElementById('state').value = profile.state || '';
        document.getElementById('zipCode').value = profile.zipCode || '';
        document.getElementById('country').value = profile.country || '';
        document.getElementById('linkedinUrl').value = profile.linkedinUrl || '';
        document.getElementById('portfolioUrl').value = profile.portfolioUrl || '';
        document.getElementById('githubUrl').value = profile.githubUrl || '';
    }

    // Load common answers
    if (result.commonAnswers) {
        const answers = result.commonAnswers;
        document.getElementById('workAuthorization').value = answers.workAuthorization || '';
        document.getElementById('sponsorship').value = answers.sponsorship || '';
        document.getElementById('relocation').value = answers.relocation || '';
        document.getElementById('remoteWork').value = answers.remoteWork || '';
        document.getElementById('startDate').value = answers.startDate || '';
        document.getElementById('noticePeriod').value = answers.noticePeriod || '';
        document.getElementById('salary').value = answers.salary || '';
        document.getElementById('whyInterested').value = answers.whyInterested || '';
        document.getElementById('coverLetter').value = answers.coverLetter || '';
    }

    // Load stats
    if (result.stats) {
        document.getElementById('formsCount').textContent = result.stats.formsAutofilled || 0;
        document.getElementById('fieldsCount').textContent = result.stats.fieldsAutofilled || 0;
    }
});

// Load Naukri profile
chrome.storage.local.get(['naukriProfile'], (result) => {
    if (result.naukriProfile) {
        const profile = result.naukriProfile;
        document.getElementById('currentDesignation').value = profile.currentDesignation || '';
        document.getElementById('currentCompany').value = profile.currentCompany || '';
        document.getElementById('currentSalary').value = profile.currentSalary || '';
        document.getElementById('expectedSalary').value = profile.expectedSalary || '';
        document.getElementById('totalExperience').value = profile.totalExperience || '';
        document.getElementById('noticePeriodNaukri').value = profile.noticePeriod || '';
        document.getElementById('currentLocation').value = profile.currentLocation || '';
        document.getElementById('preferredLocation').value = profile.preferredLocation || '';
        document.getElementById('keySkills').value = profile.keySkills || '';
        document.getElementById('education').value = profile.education || '';
        document.getElementById('panCard').value = profile.panCard || '';
        document.getElementById('passportNumber').value = profile.passportNumber || '';
        document.getElementById('dateOfBirth').value = profile.dateOfBirth || '';
        document.getElementById('maritalStatus').value = profile.maritalStatus || '';
        document.getElementById('languagesKnown').value = profile.languagesKnown || '';
        document.getElementById('permanentAddress').value = profile.permanentAddress || '';
    }
});

// Save profile
document.getElementById('saveProfile').addEventListener('click', () => {
    const profile = {
        fullName: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        state: document.getElementById('state').value,
        zipCode: document.getElementById('zipCode').value,
        country: document.getElementById('country').value,
        linkedinUrl: document.getElementById('linkedinUrl').value,
        portfolioUrl: document.getElementById('portfolioUrl').value,
        githubUrl: document.getElementById('githubUrl').value
    };

    chrome.storage.local.set({ userProfile: profile }, () => {
        showSuccess('Profile saved successfully!');

        // Notify content script
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: 'updateProfile',
                    profile: profile
                });
            }
        });
    });
});

// Save answers
document.getElementById('saveAnswers').addEventListener('click', () => {
    const answers = {
        workAuthorization: document.getElementById('workAuthorization').value,
        sponsorship: document.getElementById('sponsorship').value,
        relocation: document.getElementById('relocation').value,
        remoteWork: document.getElementById('remoteWork').value,
        startDate: document.getElementById('startDate').value,
        noticePeriod: document.getElementById('noticePeriod').value,
        salary: document.getElementById('salary').value,
        whyInterested: document.getElementById('whyInterested').value,
        coverLetter: document.getElementById('coverLetter').value
    };

    chrome.storage.local.set({ commonAnswers: answers }, () => {
        showSuccess('Answers saved successfully!');
    });
});

// Save Naukri profile
document.getElementById('saveNaukriProfile').addEventListener('click', () => {
    const profile = {
        currentDesignation: document.getElementById('currentDesignation').value,
        currentCompany: document.getElementById('currentCompany').value,
        currentSalary: document.getElementById('currentSalary').value,
        expectedSalary: document.getElementById('expectedSalary').value,
        totalExperience: document.getElementById('totalExperience').value,
        noticePeriod: document.getElementById('noticePeriodNaukri').value,
        currentLocation: document.getElementById('currentLocation').value,
        preferredLocation: document.getElementById('preferredLocation').value,
        keySkills: document.getElementById('keySkills').value,
        education: document.getElementById('education').value,
        panCard: document.getElementById('panCard').value,
        passportNumber: document.getElementById('passportNumber').value,
        dateOfBirth: document.getElementById('dateOfBirth').value,
        maritalStatus: document.getElementById('maritalStatus').value,
        languagesKnown: document.getElementById('languagesKnown').value,
        permanentAddress: document.getElementById('permanentAddress').value
    };

    chrome.storage.local.set({ naukriProfile: profile }, () => {
        showSuccess('Naukri profile saved successfully!');

        // Notify content script
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: 'updateNaukriProfile',
                    profile: profile
                });
            }
        });
    });
});

// Autofill now
document.getElementById('autofillNow').addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
            chrome.tabs.sendMessage(tabs[0].id, { action: 'autofillAll' }, (response) => {
                if (response && response.success) {
                    showSuccess('Autofill completed!');
                }
            });
        }
    });
});

// Scan form
document.getElementById('scanForm').addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
            chrome.tabs.sendMessage(tabs[0].id, { action: 'scanForm' });
            showSuccess('Form scanned!');
        }
    });
});

// Open dashboard
document.getElementById('openDashboard').addEventListener('click', () => {
    chrome.tabs.create({ url: 'http://localhost:5173' });
});

// Load auto-apply settings
chrome.storage.local.get(['autoApplySettings', 'autoApplyStats'], (result) => {
    // Load settings
    if (result.autoApplySettings) {
        const settings = result.autoApplySettings;
        document.getElementById('autoApplyEnabled').checked = settings.enabled || false;
        document.getElementById('dailyLimit').value = settings.dailyLimit || 25;
        document.getElementById('applyDelay').value = settings.applyDelay || 5;
        document.getElementById('useAiCoverLetter').checked = settings.useAiCoverLetter !== false;
        document.getElementById('skipManualReview').checked = settings.skipManualReview !== false;
        document.getElementById('smartFiltering').checked = settings.smartFiltering || false;
        document.getElementById('priorityKeywords').value = settings.priorityKeywords || '';
        document.getElementById('excludeKeywords').value = settings.excludeKeywords || '';
        document.getElementById('minSalary').value = settings.minSalary || '';

        // Update UI state
        updateAutoApplyUI(settings.enabled);
    }

    // Load stats
    if (result.autoApplyStats) {
        const stats = result.autoApplyStats;
        const today = new Date().toDateString();
        const todayStats = stats[today] || { applications: 0, success: 0 };

        document.getElementById('todayApplications').textContent = todayStats.applications;
        document.getElementById('successRate').textContent =
            todayStats.applications > 0 ? `${Math.round((todayStats.success / todayStats.applications) * 100)}%` : '0%';

        const dailyLimit = parseInt(document.getElementById('dailyLimit').value) || 25;
        const remaining = dailyLimit === 0 ? '∞' : Math.max(0, dailyLimit - todayStats.applications);
        document.getElementById('remainingToday').textContent = remaining;
    }
});

// Auto Apply toggle
document.getElementById('autoApplyEnabled').addEventListener('change', (e) => {
    const enabled = e.target.checked;
    updateAutoApplyUI(enabled);
    saveAutoApplySettings();

    // Send message to content script
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
            chrome.tabs.sendMessage(tabs[0].id, {
                action: 'updateAutoApplyStatus',
                enabled: enabled
            });
        }
    });
});

// Start Auto Apply
document.getElementById('startAutoApply').addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
            chrome.tabs.sendMessage(tabs[0].id, {
                action: 'startAutoApply'
            }, (response) => {
                if (response && response.success) {
                    showSuccess('Auto Apply started!');
                    document.getElementById('startAutoApply').style.display = 'none';
                    document.getElementById('stopAutoApply').style.display = 'block';
                } else {
                    showError('Failed to start Auto Apply. Make sure you\'re on a job search page.');
                }
            });
        }
    });
});

// Stop Auto Apply
document.getElementById('stopAutoApply').addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
            chrome.tabs.sendMessage(tabs[0].id, {
                action: 'stopAutoApply'
            }, (response) => {
                showSuccess('Auto Apply stopped!');
                document.getElementById('startAutoApply').style.display = 'block';
                document.getElementById('stopAutoApply').style.display = 'none';
            });
        }
    });
});

// Save auto-apply settings
document.getElementById('saveAutoApplySettings').addEventListener('click', () => {
    saveAutoApplySettings();
    showSuccess('Auto Apply settings saved!');
});

// Update daily limit display
document.getElementById('dailyLimit').addEventListener('change', () => {
    updateRemainingApplications();
});

function saveAutoApplySettings() {
    const settings = {
        enabled: document.getElementById('autoApplyEnabled').checked,
        dailyLimit: parseInt(document.getElementById('dailyLimit').value) || 25,
        applyDelay: parseInt(document.getElementById('applyDelay').value) || 5,
        useAiCoverLetter: document.getElementById('useAiCoverLetter').checked,
        skipManualReview: document.getElementById('skipManualReview').checked,
        smartFiltering: document.getElementById('smartFiltering').checked,
        priorityKeywords: document.getElementById('priorityKeywords').value.trim(),
        excludeKeywords: document.getElementById('excludeKeywords').value.trim(),
        minSalary: parseInt(document.getElementById('minSalary').value) || 0
    };

    chrome.storage.local.set({ autoApplySettings: settings }, () => {
        // Notify content script of updated settings
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: 'updateAutoApplySettings',
                    settings: settings
                });
            }
        });
    });

    updateRemainingApplications();
}

function updateAutoApplyUI(enabled) {
    const startButton = document.getElementById('startAutoApply');
    const statusDiv = document.getElementById('autoApplyStatus');

    if (enabled) {
        startButton.disabled = false;
        statusDiv.textContent = 'Ready - Click "Start Auto Apply" to begin';
        statusDiv.style.color = '#059669';
    } else {
        startButton.disabled = true;
        statusDiv.textContent = 'Disabled - Enable to start auto-applying';
        statusDiv.style.color = '#666';
        document.getElementById('stopAutoApply').style.display = 'none';
        document.getElementById('startAutoApply').style.display = 'block';
    }
}

function updateRemainingApplications() {
    chrome.storage.local.get(['autoApplyStats'], (result) => {
        const stats = result.autoApplyStats || {};
        const today = new Date().toDateString();
        const todayStats = stats[today] || { applications: 0, success: 0 };

        const dailyLimit = parseInt(document.getElementById('dailyLimit').value) || 25;
        const remaining = dailyLimit === 0 ? '∞' : Math.max(0, dailyLimit - todayStats.applications);
        document.getElementById('remainingToday').textContent = remaining;
    });
}

function showSuccess(message) {
    const el = document.getElementById('success-message');
    el.textContent = `✅ ${message}`;
    el.style.display = 'block';
    setTimeout(() => {
        el.style.display = 'none';
    }, 3000);
}

function showError(message) {
    const el = document.getElementById('success-message');
    el.textContent = `❌ ${message}`;
    el.style.background = '#f8d7da';
    el.style.color = '#721c24';
    el.style.display = 'block';
    setTimeout(() => {
        el.style.display = 'none';
        el.style.background = '#d4edda';
        el.style.color = '#155724';
    }, 5000);
}
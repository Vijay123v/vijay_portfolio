// ============================================================================
// BOGGULA VIJAY SIMHA REDDY - INTERACTIVE PORTFOLIO CONTROLLER
// Typewriter titles, 3D HUD Bridge, Interactive ML Simulators, Resume Modal,
// Contact Form Validation & Submission, Mobile Drawer, Scrollspy
// ============================================================================

(function () {
  'use strict';

  // ==========================================================================
  // 1. DYNAMIC TYPEWRITER TITLE ANIMATION
  // ==========================================================================
  const titles = [
    'Developer',
    'Data Analyst',
    'Machine Learning Practitioner',
    'Full-Stack Web Engineer'
  ];
  let titleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  const typedEl = document.getElementById('typed-title');

  function typeEffect() {
    if (!typedEl) return;
    const current = titles[titleIndex];

    if (isDeleting) {
      typedEl.textContent = current.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typedEl.textContent = current.substring(0, charIndex + 1);
      charIndex++;
    }

    let delay = isDeleting ? 45 : 95;

    if (!isDeleting && charIndex === current.length) {
      delay = 2200; // Pause on completed word
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      titleIndex = (titleIndex + 1) % titles.length;
      delay = 400; // Brief pause before typing next
    }

    setTimeout(typeEffect, delay);
  }

  // ==========================================================================
  // 2. 3D PORTRAIT HUD CONTROLLER BRIDGE
  // ==========================================================================
  function init3DBridge() {
    const revealBtn = document.getElementById('reveal-btn');
    const autoSpinBtn = document.getElementById('autospin-btn');
    const resetAngleBtn = document.getElementById('reset-angle-btn');
    const particlePrompt = document.getElementById('particle-orb-prompt');
    const inspectBtn = document.getElementById('inspect-3d-btn');
    const nav3DBtn = document.getElementById('btn-nav-3d');

    // Click starter particle orb
    if (particlePrompt) {
      particlePrompt.addEventListener('click', () => {
        if (window.Portrait3D) {
          window.Portrait3D.startFlyIn();
          particlePrompt.classList.add('hidden');
        }
      });
    }

    // Nav 3D button smooth scroll to hero and start/toggle
    if (nav3DBtn) {
      nav3DBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (window.Portrait3D) {
          if (!window.Portrait3D.hasFlyStarted()) {
            window.Portrait3D.startFlyIn();
            if (particlePrompt) particlePrompt.classList.add('hidden');
          } else if (window.Portrait3D.isReady()) {
            window.Portrait3D.toggleReveal();
          }
        }
      });
    }

    // Reveal Button
    if (revealBtn) {
      revealBtn.addEventListener('click', () => {
        if (window.Portrait3D) {
          window.Portrait3D.toggleReveal();
        }
      });
    }

    // Auto-spin toggle
    if (autoSpinBtn) {
      autoSpinBtn.addEventListener('click', () => {
        if (window.Portrait3D) {
          const active = window.Portrait3D.toggleAutoSpin();
          autoSpinBtn.classList.toggle('active', active);
        }
      });
    }

    // Reset Angle
    if (resetAngleBtn) {
      resetAngleBtn.addEventListener('click', () => {
        if (window.Portrait3D) {
          window.Portrait3D.resetAngle();
          if (autoSpinBtn) autoSpinBtn.classList.remove('active');
        }
      });
    }

    // Inspect 3D Calibration Assets Modal
    if (inspectBtn) {
      inspectBtn.addEventListener('click', () => {
        openModal('modal-3d-assets');
      });
    }

    // Subscribe to 3D engine state changes
    function setupStatePoll() {
      if (window.Portrait3D && window.Portrait3D.onStateChange) {
        window.Portrait3D.onStateChange((state) => {
          if (state.hasFlyStarted && particlePrompt) {
            particlePrompt.classList.add('hidden');
          }
          if (revealBtn) {
            if (!state.hasFlyStarted) {
              revealBtn.disabled = false;
              revealBtn.innerHTML = '<span>✨</span> Assemble 3D Portrait';
            } else if (!state.isReady) {
              revealBtn.disabled = true;
              revealBtn.innerHTML = '<span>⏳</span> Assembling Points...';
            } else if (state.isRevealed) {
              revealBtn.disabled = false;
              revealBtn.innerHTML = '<span>🔮</span> Back to 3D Dots';
            } else {
              revealBtn.disabled = false;
              revealBtn.innerHTML = '<span>✨</span> Reveal Real Face';
            }
          }
          if (autoSpinBtn) {
            autoSpinBtn.classList.toggle('active', state.autoSpin);
          }
        });
      } else {
        setTimeout(setupStatePoll, 150);
      }
    }
    setupStatePoll();
  }

  // ==========================================================================
  // 3. WATER QUALITY PREDICTION SIMULATOR (PROJECT 1)
  // ==========================================================================
  function initWaterQualitySimulator() {
    const phSlider = document.getElementById('sim-ph');
    const hardnessSlider = document.getElementById('sim-hardness');
    const chlorSlider = document.getElementById('sim-chlor');
    const turbSlider = document.getElementById('sim-turb');

    const phVal = document.getElementById('val-ph');
    const hardnessVal = document.getElementById('val-hardness');
    const chlorVal = document.getElementById('val-chlor');
    const turbVal = document.getElementById('val-turb');

    const verdictText = document.getElementById('sim-verdict-text');
    const accText = document.getElementById('sim-acc-text');

    if (!phSlider || !verdictText) return;

    function evaluatePotability() {
      const ph = parseFloat(phSlider.value);
      const hardness = parseFloat(hardnessSlider.value);
      const chlor = parseFloat(chlorSlider.value);
      const turb = parseFloat(turbSlider.value);

      if (phVal) phVal.textContent = ph.toFixed(1);
      if (hardnessVal) hardnessVal.textContent = Math.round(hardness) + ' mg/L';
      if (chlorVal) chlorVal.textContent = chlor.toFixed(1) + ' ppm';
      if (turbVal) turbVal.textContent = turb.toFixed(1) + ' NTU';

      // Random Forest Decision Boundaries (modeled on EPA/WHO standards)
      const phSafe = (ph >= 6.5 && ph <= 8.5);
      const hardnessSafe = (hardness <= 250);
      const chlorSafe = (chlor >= 4.0 && chlor <= 8.5);
      const turbSafe = (turb <= 4.0);

      const score = (phSafe ? 1 : 0) + (hardnessSafe ? 1 : 0) + (chlorSafe ? 1 : 0) + (turbSafe ? 1 : 0);

      if (score >= 3) {
        verdictText.textContent = 'Safe (Potable Water)';
        verdictText.className = 'verdict-text';
        const confidence = (85 + (score === 4 ? 6.8 : 2.4)).toFixed(1);
        if (accText) accText.textContent = confidence + '% Confidence';
      } else {
        verdictText.textContent = 'Unsafe (Non-Potable)';
        verdictText.className = 'verdict-text unsafe';
        const confidence = (86 + (4 - score) * 3.1).toFixed(1);
        if (accText) accText.textContent = confidence + '% Confidence';
      }
    }

    [phSlider, hardnessSlider, chlorSlider, turbSlider].forEach((slider) => {
      if (slider) slider.addEventListener('input', evaluatePotability);
    });

    evaluatePotability();
  }

  // ==========================================================================
  // 4. DEEPFAKE ATTENTION INSPECTOR SIMULATOR (PROJECT 2)
  // ==========================================================================
  function initDeepfakeSimulator() {
    const frameBtns = document.querySelectorAll('.df-frame-btn');
    const toggleHeatmapBtn = document.getElementById('btn-toggle-heatmap');
    const heatmapOverlay = document.getElementById('df-heatmap-overlay');
    const dfStatusText = document.getElementById('df-status-tag');
    const frameCanvas = document.getElementById('df-canvas');

    const frames = {
      '042': {
        type: 'Authentic / Real Frame',
        confidence: '96.4%',
        precision: '95.8%',
        recall: '94.2%',
        f1: '95.0%',
        color: '#10b981',
        isFake: false
      },
      '118': {
        type: 'Manipulated Lip-Sync Anomaly',
        confidence: '92.6%',
        precision: '93.7%',
        recall: '91.4%',
        f1: '92.5%',
        color: '#f43f5e',
        isFake: true
      },
      '254': {
        type: 'Face-Swap Boundary Inconsistency',
        confidence: '95.1%',
        precision: '94.8%',
        recall: '92.6%',
        f1: '93.7%',
        color: '#f43f5e',
        isFake: true
      }
    };

    let activeFrame = '118';
    let heatmapActive = true;

    function renderFrameVisual() {
      if (!frameCanvas) return;
      const ctx = frameCanvas.getContext('2d');
      const w = frameCanvas.width;
      const h = frameCanvas.height;

      // Draw synthetic video frame placeholder
      ctx.fillStyle = '#080306';
      ctx.fillRect(0, 0, w, h);

      // Grid lines simulating video evaluation raster
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 25) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 25) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Face silhouette bounding box
      ctx.strokeStyle = frames[activeFrame].isFake ? '#f43f5e' : '#10b981';
      ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.3, h * 0.2, w * 0.4, h * 0.6);

      // Label on box
      ctx.fillStyle = frames[activeFrame].isFake ? '#f43f5e' : '#10b981';
      ctx.font = '10px monospace';
      ctx.fillText(
        `FRAME #${activeFrame} [${frames[activeFrame].type.toUpperCase()}]`,
        w * 0.3,
        h * 0.17
      );
      ctx.fillText(`CONF: ${frames[activeFrame].confidence}`, w * 0.3, h * 0.84);
    }

    function updateFrameInfo() {
      const data = frames[activeFrame];
      if (dfStatusText) {
        dfStatusText.textContent = data.type;
        dfStatusText.style.color = data.color;
      }
      const precEl = document.getElementById('df-prec');
      const recEl = document.getElementById('df-rec');
      const f1El = document.getElementById('df-f1');
      if (precEl) precEl.textContent = data.precision;
      if (recEl) recEl.textContent = data.recall;
      if (f1El) f1El.textContent = data.f1;

      renderFrameVisual();
    }

    frameBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        frameBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeFrame = btn.getAttribute('data-frame') || '118';
        updateFrameInfo();
      });
    });

    if (toggleHeatmapBtn && heatmapOverlay) {
      toggleHeatmapBtn.addEventListener('click', () => {
        heatmapActive = !heatmapActive;
        heatmapOverlay.classList.toggle('active', heatmapActive);
        toggleHeatmapBtn.classList.toggle('active', heatmapActive);
        toggleHeatmapBtn.textContent = heatmapActive
          ? '🔥 Attention Heatmap: ON'
          : '👁️ Attention Heatmap: OFF';
      });
    }

    if (frameCanvas) {
      frameCanvas.width = 380;
      frameCanvas.height = 180;
      updateFrameInfo();
    }
  }

  // ==========================================================================
  // 5. MODAL SYSTEM (3D ASSET INSPECTOR & RESUME ATS PREVIEW)
  // ==========================================================================
  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  function initModals() {
    // Close triggers
    document.querySelectorAll('.modal-close-btn, .modal-backdrop').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target === el || el.classList.contains('modal-close-btn')) {
          const openBackdrop = el.closest('.modal-backdrop') || el;
          if (openBackdrop.classList.contains('modal-backdrop')) {
            openBackdrop.classList.remove('open');
            document.body.style.overflow = '';
          }
        }
      });
    });

    // Tab switching inside modals
    document.querySelectorAll('.modal-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const parent = btn.closest('.modal-container');
        if (!parent) return;

        const targetTab = btn.getAttribute('data-tab');
        parent.querySelectorAll('.modal-tab-btn').forEach((b) => b.classList.remove('active'));
        parent.querySelectorAll('.tab-pane').forEach((p) => p.classList.remove('active'));

        btn.classList.add('active');
        const activePane = parent.querySelector(`#${targetTab}`);
        if (activePane) activePane.classList.add('active');
      });
    });

    // Resume Preview triggers
    const resumePreviewBtns = document.querySelectorAll('.btn-preview-resume, .btn-preview-resume-lg');
    resumePreviewBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal('modal-resume-preview');
      });
    });
  }

  // ==========================================================================
  // 6. CONTACT FORM VALIDATION & SUBMISSION
  // ==========================================================================
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const feedback = document.getElementById('form-feedback');
    const submitBtn = document.getElementById('btn-submit-contact');

    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = (document.getElementById('contact-name')?.value || '').trim();
      const email = (document.getElementById('contact-email')?.value || '').trim();
      const subject = (document.getElementById('contact-subject')?.value || '').trim();
      const role = document.getElementById('contact-role')?.value || 'Recruiter / Hiring Manager';
      const message = (document.getElementById('contact-message')?.value || '').trim();

      // Client-side Validation
      if (!name) {
        showFeedback('Please enter your full name.', 'error');
        return;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showFeedback('Please provide a valid email address.', 'error');
        return;
      }
      if (!message || message.length < 10) {
        showFeedback('Please write a message with at least 10 characters.', 'error');
        return;
      }

      // Feedback sending state
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>⏳</span> Sending Message...';
      }
      showFeedback('Dispatching your inquiry...', 'info');

      try {
        // Attempt Formspree / endpoint dispatch
        const response = await fetch('https://formspree.io/f/xvgzgzyw', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            name,
            email,
            role,
            subject: subject || `Portfolio Inquiry from ${name} (${role})`,
            message
          })
        });

        if (response.ok) {
          form.reset();
          showFeedback('Thank you! Your message has been sent successfully. Vijay will respond promptly.', 'success');
          showConfirmationModal(name, email, message);
        } else {
          fallbackMailto(name, email, subject, message);
        }
      } catch (err) {
        // Offline or sandbox network fallback
        console.warn('Form endpoint unavailable, activating direct email client fallback:', err);
        fallbackMailto(name, email, subject, message);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span>✉️</span> Send Message';
        }
      }
    });

    function showFeedback(msg, type) {
      if (!feedback) return;
      feedback.textContent = msg;
      if (type === 'error') {
        feedback.style.color = 'var(--crimson-400)';
      } else if (type === 'success') {
        feedback.style.color = 'var(--emerald-400)';
      } else {
        feedback.style.color = 'var(--cyan-400)';
      }
    }

    function fallbackMailto(name, email, subject, message) {
      const emailSubject = encodeURIComponent(subject || `Inquiry from ${name} via Portfolio`);
      const emailBody = encodeURIComponent(`Hi Vijay,\n\n${message}\n\nFrom: ${name}\nEmail: ${email}`);
      const mailtoUrl = `mailto:vijaysimhareddy.121@gmail.com?subject=${emailSubject}&body=${emailBody}`;

      showFeedback('Notice: Opening your email client to send directly to vijaysimhareddy.121@gmail.com...', 'info');

      // Open mailto link
      window.location.href = mailtoUrl;

      showConfirmationModal(name, email, message, true);
    }

    function showConfirmationModal(name, email, message, isMailto = false) {
      const modal = document.getElementById('modal-contact-confirm');
      if (modal) {
        const bodyEl = modal.querySelector('.confirm-modal-body');
        if (bodyEl) {
          bodyEl.innerHTML = `
            <div style="text-align: center; margin-bottom: 20px;">
              <div style="font-size: 42px; margin-bottom: 10px;">${isMailto ? '📬' : '✅'}</div>
              <h4 style="font-size: 20px; color: #fff; margin-bottom: 6px;">
                ${isMailto ? 'Inquiry Ready in Your Email App' : 'Message Dispatched Successfully!'}
              </h4>
              <p style="font-size: 14px; color: var(--text-secondary);">
                Thank you, <strong>${escapeHtml(name)}</strong>! Vijay will get back to you at <strong>${escapeHtml(email)}</strong> shortly.
              </p>
            </div>
            <div style="background: rgba(255,255,255,0.05); padding: 16px; border-radius: 12px; margin-bottom: 20px; font-size: 13px; color: var(--text-muted); border: 1px solid rgba(255,255,255,0.08);">
              <div style="font-weight: 700; color: #fff; margin-bottom: 6px;">Message Summary:</div>
              <div>"${escapeHtml(message)}"</div>
            </div>
            <div style="display: flex; gap: 10px; justify-content: center;">
              <a href="mailto:vijaysimhareddy.121@gmail.com" class="btn-primary" style="font-size: 12px; padding: 10px 20px;">
                Direct Email App
              </a>
              <button type="button" class="btn-secondary modal-close-btn" style="font-size: 12px; padding: 10px 20px;">
                Done
              </button>
            </div>
          `;
        }
        openModal('modal-contact-confirm');
      }
    }

    function escapeHtml(str) {
      return (str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }
  }

  // ==========================================================================
  // 7. NAVIGATION SCROLLSPY & MOBILE MENU
  // ==========================================================================
  function initNavigation() {
    const mobileToggle = document.getElementById('mobile-nav-toggle');
    const mobileDrawer = document.getElementById('mobile-nav-drawer');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    if (mobileToggle && mobileDrawer) {
      mobileToggle.addEventListener('click', () => {
        mobileDrawer.classList.toggle('open');
      });
      mobileDrawer.querySelectorAll('.nav-link').forEach((link) => {
        link.addEventListener('click', () => {
          mobileDrawer.classList.remove('open');
        });
      });
    }

    // Scrollspy to highlight active nav link
    window.addEventListener('scroll', () => {
      const scrollY = window.pageYOffset;
      sections.forEach((section) => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 120;
        const sectionId = section.getAttribute('id');

        if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
          navLinks.forEach((link) => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${sectionId}`) {
              link.classList.add('active');
            }
          });
        }
      });
    });
  }

  // ==========================================================================
  // INITIALIZATION ON LOAD
  // ==========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    typeEffect();
    init3DBridge();
    initWaterQualitySimulator();
    initDeepfakeSimulator();
    initModals();
    initContactForm();
    initNavigation();
  });
})();

/**
 * Wanofi Niguse — Personal Portfolio Interactions
 * Features:
 * - Dark / Light theme persistence
 * - Responsive mobile drawer navigation
 * - Active section tracking & smooth scrolling
 * - Animated typing effect
 * - Scroll reveal animations & skill meters
 * - Skill category filtering
 * - Copy-to-clipboard & placeholder link guidance
 * - Client-side contact form validation
 * - Back-to-top button & dynamic footer year
 */

(function () {
  'use strict';

  const THEME_STORAGE_KEY = 'wanofi-portfolio-theme';
  const PLACEHOLDER_MARKERS = ['your-username', 'your-profile', 'your_username', 'your.email@example.com'];

  const htmlEl = document.documentElement;
  const navbar = document.getElementById('navbar');
  const navMenu = document.getElementById('navMenu');
  const navToggle = document.getElementById('navToggle');
  const navBackdrop = document.getElementById('navBackdrop');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const themeToggle = document.getElementById('themeToggle');
  const typedTextEl = document.getElementById('typedText');
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const skillCards = Array.from(document.querySelectorAll('.skill-card'));
  const backToTopBtn = document.getElementById('backToTop');
  const contactForm = document.getElementById('contactForm');
  const toastEl = document.getElementById('toast');
  const currentYearEl = document.getElementById('currentYear');

  let toastTimer = null;

  /* --------------------------------------------------------------------------
     Toast Notification Helper
     -------------------------------------------------------------------------- */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3400);
  }

  /* --------------------------------------------------------------------------
     1. Dark / Light Theme Toggle
     -------------------------------------------------------------------------- */
  function applyTheme(theme) {
    htmlEl.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute(
        'aria-label',
        theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'
      );
    }
  }

  function initTheme() {
    const current = htmlEl.getAttribute('data-theme') || 'dark';
    applyTheme(current);

    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        const nextTheme = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
        try {
          localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        } catch (err) {
          // Ignore storage errors in restricted browsing modes
        }
      });
    }
  }

  /* --------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     -------------------------------------------------------------------------- */
  function setMobileMenu(open) {
    if (!navMenu || !navToggle) return;
    navMenu.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    if (navBackdrop) {
      navBackdrop.classList.toggle('active', open);
    }
  }

  function initNavigation() {
    if (navToggle) {
      navToggle.addEventListener('click', () => {
        const isOpen = navMenu && navMenu.classList.contains('open');
        setMobileMenu(!isOpen);
      });
    }

    if (navBackdrop) {
      navBackdrop.addEventListener('click', () => setMobileMenu(false));
    }

    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMenu && navMenu.classList.contains('open')) {
        setMobileMenu(false);
        if (navToggle) navToggle.focus();
      }
    });
  }

  /* --------------------------------------------------------------------------
     3. Active Section Highlighting & Scroll UI (Navbar + Back-to-Top)
     -------------------------------------------------------------------------- */
  function initScrollHandlers() {
    const sections = Array.from(document.querySelectorAll('main section[id]'));

    function updateOnScroll() {
      const scrollY = window.scrollY || window.pageYOffset;

      if (navbar) {
        navbar.classList.toggle('scrolled', scrollY > 18);
      }

      if (backToTopBtn) {
        backToTopBtn.classList.toggle('visible', scrollY > 420);
      }

      // Highlight nav link matching current scroll position
      const marker = scrollY + 140;
      let activeId = sections[0] ? sections[0].id : 'home';
      for (const sec of sections) {
        if (sec.offsetTop <= marker) {
          activeId = sec.id;
        }
      }

      navLinks.forEach((link) => {
        const matches = link.getAttribute('href') === `#${activeId}`;
        link.classList.toggle('active', matches);
      });
    }

    window.addEventListener('scroll', updateOnScroll, { passive: true });
    updateOnScroll();

    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* --------------------------------------------------------------------------
     4. Animated Typing Effect
     -------------------------------------------------------------------------- */
  function initTypingEffect() {
    if (!typedTextEl) return;

    const phrases = [
      'Web Development',
      'Software Engineering',
      'Database Management',
      'Computer Systems',
      'Problem Solving'
    ];

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      typedTextEl.textContent = phrases[0];
      return;
    }

    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let isDeleting = true;

    function tick() {
      const currentPhrase = phrases[phraseIndex];

      if (isDeleting) {
        charIndex -= 1;
        typedTextEl.textContent = currentPhrase.slice(0, charIndex);

        if (charIndex === 0) {
          isDeleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          setTimeout(tick, 320);
          return;
        }
        setTimeout(tick, 42);
      } else {
        charIndex += 1;
        typedTextEl.textContent = currentPhrase.slice(0, charIndex);

        if (charIndex === currentPhrase.length) {
          isDeleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 80);
      }
    }

    setTimeout(tick, 1600);
  }

  /* --------------------------------------------------------------------------
     5. Scroll Reveal Animations
     -------------------------------------------------------------------------- */
  function initScrollReveal() {
    const revealEls = Array.from(document.querySelectorAll('.reveal'));
    if (!revealEls.length) return;

    if (!('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.getAttribute('data-delay') || 0);
          if (delay > 0) {
            entry.target.style.transitionDelay = `${delay}ms`;
          }
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* --------------------------------------------------------------------------
     6. Technical Skills Category Filter
     -------------------------------------------------------------------------- */
  function initSkillFilters() {
    if (!filterButtons.length || !skillCards.length) return;

    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.getAttribute('data-filter');

        filterButtons.forEach((btn) => {
          const isSelected = btn === button;
          btn.classList.toggle('active', isSelected);
          btn.setAttribute('aria-selected', String(isSelected));
        });

        skillCards.forEach((card) => {
          const category = card.getAttribute('data-category');
          const matches = filter === 'all' || category === filter;
          card.classList.toggle('is-hidden', !matches);
          if (matches) {
            card.classList.add('is-visible');
          }
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
     7. Copy Button & Editable Placeholder Link Notice
     -------------------------------------------------------------------------- */
  function initUtilityActions() {
    const copyButtons = Array.from(document.querySelectorAll('.copy-btn'));
    copyButtons.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const textToCopy = btn.getAttribute('data-copy') || '';
        if (!textToCopy) return;
        try {
          await navigator.clipboard.writeText(textToCopy);
          showToast(`Copied "${textToCopy}" — remember to replace it with your real email in index.html.`);
        } catch (err) {
          showToast('Copy failed. You can edit the email directly in index.html.');
        }
      });
    });

    const placeholderLinks = Array.from(document.querySelectorAll('[data-placeholder-link="true"]'));
    placeholderLinks.forEach((link) => {
      link.addEventListener('click', (event) => {
        const href = link.getAttribute('href') || '';
        const isStillPlaceholder =
          href === '#projects' ||
          PLACEHOLDER_MARKERS.some((marker) => href.includes(marker));

        if (isStillPlaceholder) {
          event.preventDefault();
          showToast('Placeholder link: update the href in index.html with your actual project or profile URL.');
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     8. Contact Form Validation
     -------------------------------------------------------------------------- */
  function initContactForm() {
    if (!contactForm) return;

    const nameInput = document.getElementById('contactName');
    const emailInput = document.getElementById('contactEmail');
    const subjectInput = document.getElementById('contactSubject');
    const messageInput = document.getElementById('contactMessage');
    const formStatus = document.getElementById('formStatus');
    const submitBtn = document.getElementById('submitBtn');

    const fields = [
      {
        input: nameInput,
        errorEl: document.getElementById('nameError'),
        validate: (val) => (val.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).')
      },
      {
        input: emailInput,
        errorEl: document.getElementById('emailError'),
        validate: (val) => {
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
          return emailPattern.test(val.trim()) ? '' : 'Please enter a valid email address.';
        }
      },
      {
        input: subjectInput,
        errorEl: document.getElementById('subjectError'),
        validate: (val) => (val.trim().length >= 3 ? '' : 'Please enter a subject (at least 3 characters).')
      },
      {
        input: messageInput,
        errorEl: document.getElementById('messageError'),
        validate: (val) => (val.trim().length >= 10 ? '' : 'Please write a message of at least 10 characters.')
      }
    ];

    function validateField(field) {
      if (!field.input || !field.errorEl) return true;
      const errorMsg = field.validate(field.input.value);
      const group = field.input.closest('.form-group');

      field.errorEl.textContent = errorMsg;
      if (group) {
        group.classList.toggle('has-error', Boolean(errorMsg));
      }
      return !errorMsg;
    }

    fields.forEach((field) => {
      if (!field.input) return;
      field.input.addEventListener('input', () => {
        if (field.input.closest('.form-group')?.classList.contains('has-error')) {
          validateField(field);
        }
        if (formStatus) {
          formStatus.textContent = '';
          formStatus.className = 'form-status';
        }
      });
      field.input.addEventListener('blur', () => validateField(field));
    });

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const allValid = fields.map(validateField).every(Boolean);

      if (!allValid) {
        if (formStatus) {
          formStatus.textContent = 'Please fix the highlighted fields before submitting.';
          formStatus.className = 'form-status error';
        }
        const firstInvalid = fields.find((f) => f.errorEl && f.errorEl.textContent);
        if (firstInvalid && firstInvalid.input) firstInvalid.input.focus();
        return;
      }

      const sendIconSvg =
        '<svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true">' +
        '<path d="m22 2-7 20-4-9-9-4Z"></path>' +
        '<path d="M22 2 11 13"></path></svg>';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Validating...</span>';
      }

      setTimeout(() => {
        const senderName = nameInput ? nameInput.value.trim() : 'Friend';
        if (formStatus) {
          formStatus.textContent =
            `Thank you, ${senderName}! Your message passed validation. Connect a backend or form service (see note below) to send real emails.`;
          formStatus.className = 'form-status success';
        }

        contactForm.reset();
        fields.forEach((f) => {
          const group = f.input?.closest('.form-group');
          if (group) group.classList.remove('has-error');
          if (f.errorEl) f.errorEl.textContent = '';
        });

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `${sendIconSvg} <span>Send Message</span>`;
        }
      }, 450);
    });
  }

  /* --------------------------------------------------------------------------
     9. Dynamic Footer Year
     -------------------------------------------------------------------------- */
  function initFooterYear() {
    if (currentYearEl) {
      currentYearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* Initialize All Modules */
  initTheme();
  initNavigation();
  initScrollHandlers();
  initTypingEffect();
  initScrollReveal();
  initSkillFilters();
  initUtilityActions();
  initContactForm();
  initFooterYear();
})();

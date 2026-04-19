/* ============================================================
   NestWell Senior Advisors — script.js
   ============================================================ */

'use strict';

/* ── Sticky header shadow ─────────────────────────────────── */
const header = document.getElementById('site-header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 10);
}, { passive: true });

/* ── Mobile menu toggle ───────────────────────────────────── */
const menuToggle = document.getElementById('menu-toggle');
const mainNav    = document.getElementById('main-nav');

menuToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('open');
  menuToggle.classList.toggle('open', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

/* Close nav when a link is clicked */
mainNav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mainNav.classList.remove('open');
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

/* Close nav on outside click */
document.addEventListener('click', e => {
  if (!header.contains(e.target) && mainNav.classList.contains('open')) {
    mainNav.classList.remove('open');
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
});

/* ── Intersection Observer — fade-in on scroll ───────────── */
const fadeEls = document.querySelectorAll('.fade-in');

const observer = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      /* Staggered delay for sibling grid items */
      const siblings = entry.target.parentElement
        ? [...entry.target.parentElement.querySelectorAll('.fade-in:not(.visible)')]
        : [];
      const idx = siblings.indexOf(entry.target);
      const delay = idx >= 0 ? idx * 80 : 0;

      setTimeout(() => {
        entry.target.classList.add('visible');
      }, delay);

      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

fadeEls.forEach(el => observer.observe(el));

/* ── Hero search form ─────────────────────────────────────── */
const heroSearchForm = document.getElementById('hero-search-form');

heroSearchForm.addEventListener('submit', e => {
  e.preventDefault();
  const care = document.getElementById('care-need').value;
  const zip  = document.getElementById('zip-code').value.trim();

  if (!care || !zip) {
    if (!care) document.getElementById('care-need').focus();
    else       document.getElementById('zip-code').focus();
    shakeForm(heroSearchForm);
    return;
  }

  /* Smooth scroll to contact section with pre-filled data */
  const careTypeSelect = document.getElementById('care-type');
  if (careTypeSelect) {
    [...careTypeSelect.options].forEach(opt => {
      if (opt.text === care) opt.selected = true;
    });
  }
  const locationInput = document.getElementById('location');
  if (locationInput) locationInput.value = zip;

  scrollToSection('#contact');
});

/* ── Contact form validation & submission ─────────────────── */
const contactForm = document.getElementById('contact-form');
const formSuccess  = document.getElementById('form-success');
const submitBtn    = document.getElementById('submit-btn');

const validators = {
  'first-name': val => val.trim().length >= 2   ? '' : 'Please enter your first name.',
  'last-name':  val => val.trim().length >= 2   ? '' : 'Please enter your last name.',
  'email':      val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? '' : 'Please enter a valid email address.',
  'phone':      val => /^[\d\s\(\)\-\+]{7,}$/.test(val.trim()) ? '' : 'Please enter a valid phone number.',
  'care-type':  val => val !== '' ? '' : 'Please select a care type.',
};

function validateField(name, value) {
  const fn = validators[name];
  return fn ? fn(value) : '';
}

function showError(inputId, message) {
  const input = document.getElementById(inputId);
  const errEl = document.getElementById(`${inputId}-error`);
  if (input)  input.classList.toggle('error', !!message);
  if (errEl)  errEl.textContent = message;
}

function clearError(inputId) {
  showError(inputId, '');
}

/* Live validation on blur */
Object.keys(validators).forEach(name => {
  const input = document.getElementById(name);
  if (!input) return;
  input.addEventListener('blur', () => {
    showError(name, validateField(name, input.value));
  });
  input.addEventListener('input', () => {
    if (input.classList.contains('error')) {
      showError(name, validateField(name, input.value));
    }
  });
});

contactForm.addEventListener('submit', async e => {
  e.preventDefault();

  let isValid = true;

  Object.keys(validators).forEach(name => {
    const input = document.getElementById(name);
    if (!input) return;
    const error = validateField(name, input.value);
    showError(name, error);
    if (error) isValid = false;
  });

  if (!isValid) {
    const firstError = contactForm.querySelector('.error');
    if (firstError) firstError.focus();
    shakeForm(contactForm);
    return;
  }

  /* Simulate async submission */
  submitBtn.classList.add('submitting');
  submitBtn.disabled = true;

  await simulateSubmit();

  submitBtn.classList.remove('submitting');
  submitBtn.disabled = false;

  contactForm.hidden = true;
  formSuccess.hidden = false;
  formSuccess.focus();
  formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

function simulateSubmit() {
  return new Promise(resolve => setTimeout(resolve, 1400));
}

/* ── Shake animation helper ───────────────────────────────── */
function shakeForm(form) {
  form.style.animation = 'none';
  form.offsetHeight; /* reflow */
  form.style.animation = 'shake 0.42s cubic-bezier(0.36,0.07,0.19,0.97) both';
  setTimeout(() => { form.style.animation = ''; }, 500);
}

/* Add shake keyframes dynamically */
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    10%, 90% { transform: translateX(-3px); }
    20%, 80% { transform: translateX(4px); }
    30%, 50%, 70% { transform: translateX(-5px); }
    40%, 60% { transform: translateX(5px); }
  }
`;
document.head.appendChild(shakeStyle);

/* ── Phone number formatter ───────────────────────────────── */
const phoneInput = document.getElementById('phone');
if (phoneInput) {
  phoneInput.addEventListener('input', () => {
    let val = phoneInput.value.replace(/\D/g, '').slice(0, 10);
    if (val.length >= 6) {
      val = `(${val.slice(0,3)}) ${val.slice(3,6)}-${val.slice(6)}`;
    } else if (val.length >= 3) {
      val = `(${val.slice(0,3)}) ${val.slice(3)}`;
    }
    phoneInput.value = val;
  });
}

/* ── Smooth scroll utility ────────────────────────────────── */
function scrollToSection(selector) {
  const target = document.querySelector(selector);
  if (!target) return;
  const headerH = header.offsetHeight;
  const top = target.getBoundingClientRect().top + window.scrollY - headerH - 16;
  window.scrollTo({ top, behavior: 'smooth' });
}

/* Override all anchor href="#…" clicks for offset-aware smooth scroll */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const href = link.getAttribute('href');
    if (href === '#') return;
    e.preventDefault();
    scrollToSection(href);
  });
});

/* ── Stat counter animation ───────────────────────────────── */
function animateCounter(el, target, suffix, duration = 1800) {
  const start     = performance.now();
  const isDecimal = target % 1 !== 0;

  function step(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3); /* ease-out cubic */
    const value    = eased * target;

    el.textContent = (isDecimal ? value.toFixed(1) : Math.round(value).toLocaleString()) + suffix;

    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const statsBar = document.querySelector('.stats-bar');
let statsAnimated = false;

const statsObserver = new IntersectionObserver(entries => {
  if (entries[0].isIntersecting && !statsAnimated) {
    statsAnimated = true;
    document.querySelectorAll('.stat-item strong').forEach(el => {
      const raw    = el.textContent.trim();
      const num    = parseFloat(raw.replace(/[^0-9.]/g, ''));
      const suffix = raw.replace(/[0-9.]/g, '').trim();
      if (!isNaN(num)) animateCounter(el, num, suffix);
    });
  }
}, { threshold: 0.5 });

if (statsBar) statsObserver.observe(statsBar);

/* ── Keyboard trap for mobile nav ─────────────────────────── */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && mainNav.classList.contains('open')) {
    mainNav.classList.remove('open');
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    menuToggle.focus();
  }
});

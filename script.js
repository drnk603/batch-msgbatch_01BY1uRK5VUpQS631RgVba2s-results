(function() {
  'use strict';

  if (typeof window.__app === 'undefined') {
    window.__app = {};
  }

  var app = window.__app;

  function debounce(func, wait) {
    var timeout;
    return function() {
      var context = this;
      var args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(function() {
        func.apply(context, args);
      }, wait);
    };
  }

  function throttle(func, limit) {
    var inThrottle;
    return function() {
      var args = arguments;
      var context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(function() {
          inThrottle = false;
        }, limit);
      }
    };
  }

  function initBurgerMenu() {
    if (app.burgerInitialized) return;
    app.burgerInitialized = true;

    var toggle = document.querySelector('.c-nav__toggle');
    var menu = document.querySelector('.c-nav__menu');
    var navLinks = document.querySelectorAll('.c-nav__link');

    if (!toggle || !menu) return;

    var isOpen = false;
    var focusableElements = [];
    var firstFocusable = null;
    var lastFocusable = null;

    function updateFocusableElements() {
      focusableElements = menu.querySelectorAll('a[href], button:not([disabled])');
      if (focusableElements.length > 0) {
        firstFocusable = focusableElements[0];
        lastFocusable = focusableElements[focusableElements.length - 1];
      }
    }

    function openMenu() {
      isOpen = true;
      menu.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('u-no-scroll');
      updateFocusableElements();
      if (firstFocusable) {
        setTimeout(function() {
          firstFocusable.focus();
        }, 100);
      }
    }

    function closeMenu() {
      isOpen = false;
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('u-no-scroll');
    }

    function toggleMenu() {
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    }

    toggle.addEventListener('click', function(e) {
      e.preventDefault();
      toggleMenu();
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && isOpen) {
        closeMenu();
        toggle.focus();
      }

      if (isOpen && e.key === 'Tab') {
        if (focusableElements.length === 0) return;

        if (e.shiftKey) {
          if (document.activeElement === firstFocusable) {
            e.preventDefault();
            lastFocusable.focus();
          }
        } else {
          if (document.activeElement === lastFocusable) {
            e.preventDefault();
            firstFocusable.focus();
          }
        }
      }
    });

    document.addEventListener('click', function(e) {
      if (!isOpen) return;
      if (!menu.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    for (var i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener('click', function() {
        closeMenu();
      });
    }

    var resizeHandler = debounce(function() {
      if (window.innerWidth >= 1024 && isOpen) {
        closeMenu();
      }
    }, 150);

    window.addEventListener('resize', resizeHandler, { passive: true });
  }

  function initSmoothScroll() {
    if (app.smoothScrollInitialized) return;
    app.smoothScrollInitialized = true;

    var isHomepage = window.location.pathname === '/' || window.location.pathname.endsWith('/index.html');

    if (!isHomepage) {
      var anchorLinks = document.querySelectorAll('a[href^="#"]');
      for (var i = 0; i < anchorLinks.length; i++) {
        var link = anchorLinks[i];
        var href = link.getAttribute('href');
        if (href && href !== '#' && href !== '#!' && href.indexOf('#section-') === 0) {
          link.setAttribute('href', '/' + href);
        }
      }
    }

    document.addEventListener('click', function(e) {
      var target = e.target;
      while (target && target.tagName !== 'A') {
        target = target.parentElement;
      }

      if (!target || target.tagName !== 'A') return;

      var href = target.getAttribute('href');
      if (!href || href === '#' || href === '#!') return;

      var hashIndex = href.indexOf('#');
      if (hashIndex === -1) return;

      var path = href.substring(0, hashIndex);
      var hash = href.substring(hashIndex);

      var currentPath = window.location.pathname;
      var isSamePage = !path || path === currentPath || (path === '/' && (currentPath === '/' || currentPath.endsWith('/index.html')));

      if (isSamePage) {
        e.preventDefault();

        var targetElement = document.querySelector(hash);
        if (!targetElement) return;

        var header = document.querySelector('.l-header');
        var offset = header ? header.offsetHeight : 80;

        var elementPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
        var offsetPosition = elementPosition - offset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });

        if (history.pushState) {
          history.pushState(null, null, hash);
        }
      }
    });
  }

  function initScrollSpy() {
    if (app.scrollSpyInitialized) return;
    app.scrollSpyInitialized = true;

    var navLinks = document.querySelectorAll('.c-nav__link[href^="#"]');
    if (navLinks.length === 0) return;

    var sections = [];
    for (var i = 0; i < navLinks.length; i++) {
      var href = navLinks[i].getAttribute('href');
      if (href && href !== '#') {
        var section = document.querySelector(href);
        if (section) {
          sections.push({ link: navLinks[i], section: section });
        }
      }
    }

    if (sections.length === 0) return;

    var scrollHandler = throttle(function() {
      var scrollPosition = window.scrollY + 100;

      for (var i = sections.length - 1; i >= 0; i--) {
        var item = sections[i];
        if (item.section.offsetTop <= scrollPosition) {
          for (var j = 0; j < sections.length; j++) {
            sections[j].link.classList.remove('active');
            sections[j].link.removeAttribute('aria-current');
          }
          item.link.classList.add('active');
          item.link.setAttribute('aria-current', 'page');
          break;
        }
      }
    }, 100);

    window.addEventListener('scroll', scrollHandler, { passive: true });
  }

  function initActiveMenu() {
    if (app.activeMenuInitialized) return;
    app.activeMenuInitialized = true;

    var navLinks = document.querySelectorAll('.c-nav__link');
    var currentPath = window.location.pathname;

    for (var i = 0; i < navLinks.length; i++) {
      var link = navLinks[i];
      var href = link.getAttribute('href');
      
      link.removeAttribute('aria-current');
      link.classList.remove('active');

      if (!href || href.indexOf('#') === 0) continue;

      var linkPath = href.split('#')[0];

      var isMatch = false;
      if (linkPath === currentPath) {
        isMatch = true;
      } else if ((currentPath === '/' || currentPath.endsWith('/index.html')) && (linkPath === '/' || linkPath === 'index.html' || linkPath === './index.html')) {
        isMatch = true;
      } else if (currentPath.endsWith(linkPath) && linkPath !== '') {
        isMatch = true;
      }

      if (isMatch) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('active');
      }
    }
  }

  function initForms() {
    if (app.formsInitialized) return;
    app.formsInitialized = true;

    var contactForm = document.getElementById('contact-form');
    if (!contactForm) return;

    var nameField = document.getElementById('name');
    var emailField = document.getElementById('email');
    var phoneField = document.getElementById('phone');
    var subjectField = document.getElementById('subject');
    var messageField = document.getElementById('message');
    var privacyField = document.getElementById('privacy');
    var submitButton = contactForm.querySelector('button[type="submit"]');

    function showError(field, message) {
      var errorElement = field.parentElement.querySelector('.c-form__error');
      if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
      }
      field.parentElement.classList.add('has-error');
    }

    function clearError(field) {
      var errorElement = field.parentElement.querySelector('.c-form__error');
      if (errorElement) {
        errorElement.textContent = '';
        errorElement.style.display = 'none';
      }
      field.parentElement.classList.remove('has-error');
    }

    function clearAllErrors() {
      var allFields = [nameField, emailField, phoneField, subjectField, messageField, privacyField];
      for (var i = 0; i < allFields.length; i++) {
        if (allFields[i]) {
          clearError(allFields[i]);
        }
      }
    }

    function validateName(value) {
      if (!value || value.trim().length === 0) {
        return 'Bitte geben Sie Ihren Namen ein.';
      }
      if (value.trim().length < 2) {
        return 'Der Name muss mindestens 2 Zeichen lang sein.';
      }
      return null;
    }

    function validateEmail(value) {
      if (!value || value.trim().length === 0) {
        return 'Bitte geben Sie Ihre E-Mail-Adresse ein.';
      }
      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(value)) {
        return 'Bitte geben Sie eine gültige E-Mail-Adresse ein.';
      }
      return null;
    }

    function validatePhone(value) {
      if (!value || value.trim().length === 0) {
        return null;
      }
      var phonePattern = /^[\d\s\+\(\)\-]{7,20}$/;
      if (!phonePattern.test(value)) {
        return 'Bitte geben Sie eine gültige Telefonnummer ein.';
      }
      return null;
    }

    function validateSubject(value) {
      if (!value || value.trim().length === 0) {
        return 'Bitte wählen Sie ein Betreff aus.';
      }
      return null;
    }

    function validateMessage(value) {
      if (!value || value.trim().length === 0) {
        return 'Bitte geben Sie eine Nachricht ein.';
      }
      if (value.trim().length < 10) {
        return 'Die Nachricht muss mindestens 10 Zeichen lang sein.';
      }
      return null;
    }

    function validatePrivacy(checked) {
      if (!checked) {
        return 'Bitte akzeptieren Sie die Datenschutzbestimmungen.';
      }
      return null;
    }

    function validateForm() {
      clearAllErrors();
      var isValid = true;

      var nameError = validateName(nameField.value);
      if (nameError) {
        showError(nameField, nameError);
        isValid = false;
      }

      var emailError = validateEmail(emailField.value);
      if (emailError) {
        showError(emailField, emailError);
        isValid = false;
      }

      if (phoneField) {
        var phoneError = validatePhone(phoneField.value);
        if (phoneError) {
          showError(phoneField, phoneError);
          isValid = false;
        }
      }

      var subjectError = validateSubject(subjectField.value);
      if (subjectError) {
        showError(subjectField, subjectError);
        isValid = false;
      }

      var messageError = validateMessage(messageField.value);
      if (messageError) {
        showError(messageField, messageError);
        isValid = false;
      }

      var privacyError = validatePrivacy(privacyField.checked);
      if (privacyError) {
        showError(privacyField, privacyError);
        isValid = false;
      }

      return isValid;
    }

    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();

      if (!validateForm()) {
        return;
      }

      if (submitButton) {
        submitButton.disabled = true;
        var originalText = submitButton.innerHTML;
        submitButton.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Wird gesendet...';

        setTimeout(function() {
          window.location.href = 'thank_you.html';
        }, 500);
      }
    });

    var fields = [nameField, emailField, phoneField, messageField];
    for (var i = 0; i < fields.length; i++) {
      if (fields[i]) {
        fields[i].addEventListener('blur', function() {
          var field = this;
          clearError(field);
        });
      }
    }
  }

  function initScrollToTop() {
    if (app.scrollToTopInitialized) return;
    app.scrollToTopInitialized = true;

    var skipLink = document.querySelector('.u-skip-link, .u-visually-hidden');
    if (!skipLink) return;

    var scrollHandler = throttle(function() {
      if (window.pageYOffset > 300) {
        skipLink.classList.add('show-scroll-top');
      } else {
        skipLink.classList.remove('show-scroll-top');
      }
    }, 200);

    window.addEventListener('scroll', scrollHandler, { passive: true });

    skipLink.addEventListener('click', function(e) {
      var href = this.getAttribute('href');
      if (href === '#top' || href === '#main-content' || href === '#') {
        e.preventDefault();
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      }
    });
  }

  function initModalHandlers() {
    if (app.modalInitialized) return;
    app.modalInitialized = true;

    var privacyLinks = document.querySelectorAll('a[href*="privacy"]');
    var cookieSettingsLinks = document.querySelectorAll('.js-cookie-settings');

    for (var i = 0; i < privacyLinks.length; i++) {
      privacyLinks[i].addEventListener('click', function(e) {
        var href = this.getAttribute('href');
        if (href && href.indexOf('privacy') !== -1 && this.getAttribute('target') !== '_blank') {
          var targetPage = href.indexOf('privacy.html') !== -1 || href.indexOf('/privacy') !== -1;
          if (!targetPage) {
            e.preventDefault();
            window.location.href = 'privacy.html';
          }
        }
      });
    }

    for (var j = 0; j < cookieSettingsLinks.length; j++) {
      cookieSettingsLinks[j].addEventListener('click', function(e) {
        e.preventDefault();
        window.location.href = 'cookie_policy.html';
      });
    }
  }

  function initImageFallback() {
    if (app.imageInitialized) return;
    app.imageInitialized = true;

    var images = document.querySelectorAll('img');

    for (var i = 0; i < images.length; i++) {
      var img = images[i];

      if (!img.classList.contains('img-fluid')) {
        img.classList.add('img-fluid');
      }

      var isLogo = img.classList.contains('c-logo__img');
      var isCritical = img.hasAttribute('data-critical');

      if (!img.hasAttribute('loading') && !isLogo && !isCritical) {
        img.setAttribute('loading', 'lazy');
      }

      img.addEventListener('error', function(e) {
        var failedImg = e.target;
        var svgPlaceholder = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"%3E%3Crect fill="%23e9ecef" width="400" height="300"/%3E%3Ctext fill="%236c757d" font-family="sans-serif" font-size="18" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3EBild nicht verfügbar%3C/text%3E%3C/svg%3E';
        failedImg.src = svgPlaceholder;
        failedImg.style.objectFit = 'contain';
      });
    }
  }

  function initRippleEffect() {
    if (app.rippleInitialized) return;
    app.rippleInitialized = true;

    var buttons = document.querySelectorAll('.c-button, .btn, button[type="submit"]');

    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('mousedown', function(e) {
        this.classList.add('active');
      });

      buttons[i].addEventListener('mouseup', function() {
        var btn = this;
        setTimeout(function() {
          btn.classList.remove('active');
        }, 200);
      });

      buttons[i].addEventListener('mouseleave', function() {
        this.classList.remove('active');
      });
    }
  }

  function initAccessibility() {
    if (app.a11yInitialized) return;
    app.a11yInitialized = true;

    var focusableElements = document.querySelectorAll('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])');

    for (var i = 0; i < focusableElements.length; i++) {
      focusableElements[i].addEventListener('focus', function() {
        this.classList.add('has-focus');
      });

      focusableElements[i].addEventListener('blur', function() {
        this.classList.remove('has-focus');
      });
    }

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Tab') {
        document.body.classList.add('user-is-tabbing');
      }
    });

    document.addEventListener('mousedown', function() {
      document.body.classList.remove('user-is-tabbing');
    });
  }

  app.init = function() {
    initBurgerMenu();
    initSmoothScroll();
    initScrollSpy();
    initActiveMenu();
    initForms();
    initScrollToTop();
    initModalHandlers();
    initImageFallback();
    initRippleEffect();
    initAccessibility();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', app.init);
  } else {
    app.init();
  }

})();

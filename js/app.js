(function () {
  'use strict';

  const { isConfigured, isValidGoogleDriveOrDocsUrl, escapeHtml, formatDate, apiGet } = window.DMSUtils;

  const FEATURED_MATERIALS = [
    {
      id: '12th-chemistry-tamil-important-questions',
      title: '12th Chemistry Important Questions — Tamil Medium',
      description: 'Important questions for Class 12 Chemistry in Tamil medium. Free PDF — download and start your revision.',
      class: '12th',
      subject: 'Chemistry',
      type: 'Important Questions PDF',
      driveLink: 'https://drive.google.com/file/d/1vna3kdZvw7Oocj14i6NB4M5eatKieE8_/view?usp=drivesdk',
      date: '2026-12-18T00:00:00.000Z',
    },
  ];

  function withFeaturedMaterials(materials) {
    const links = new Set(materials.map(function (item) { return item.driveLink; }));
    return FEATURED_MATERIALS.filter(function (item) { return !links.has(item.driveLink); }).concat(materials);
  }

  // Leo flow: Website View -> Blogger material page -> Download (Drive direct).
  // Fill bloggerUrl per Drive file ID after each Blogger page is published.
  // Empty = safe fallback to Blogger search for that exact title (never broken).
  const BLOGGER_MATERIAL_LINKS = {
    '1gmP7YJDX8bLqn8wqifJgAC0miP3D7Val': 'https://dmsdigitalacademy.blogspot.com/2026/12/maths-half-yearly-2026-free-pdf-dms.html',
    '11FRsthOEpuk0IdT_1WFSL_Xy7OAV4esj': 'https://dmsdigitalacademy.blogspot.com/2026/12/physics-study-material-tamil-medium.html',
    '1zyZCU7gs6mIz2-PcJphBnMG41E9qotUh': 'https://dmsdigitalacademy.blogspot.com/2026/12/physics-study-material-english-medium.html',
    '1-EamQKqSNgkg8CYO8mpRGOSNTA3RVW11': 'https://dmsdigitalacademy.blogspot.com/2026/12/computer-science-study-material-english.html',
    '1yya974r7FufScGlkQjPPpwlyfR26z5pM': 'https://dmsdigitalacademy.blogspot.com/2026/12/computer-science-study-material-tamil.html',
    '1lDLwP1O531jQSQfQ36y2MGAfMZwJCPmc': 'https://dmsdigitalacademy.blogspot.com/2026/12/english-study-material-3-free-pdf-dms.html',
    '1Jw-XtdYWcT-VkDi5NnB75XAdr1Jd9b5i': 'https://dmsdigitalacademy.blogspot.com/2026/12/english-grammar-study-material-free-pdf.html',
    '1t91_iVhLOEymf8_IE-ts8MFphXUM-SjM': 'https://dmsdigitalacademy.blogspot.com/2026/12/tamil-study-material-free-pdf-dms.html',
    '1vna3kdZvw7Oocj14i6NB4M5eatKieE8_': 'https://dmsdigitalacademy.blogspot.com/2026/12/chemistry-study-material-tamil-medium.html',
    '1mFoG20HP2_9obFTl1C4PXxnHj5akzRh6': 'https://dmsdigitalacademy.blogspot.com/2026/12/biology-study-material-tamil-medium.html',
    '1mCLIa-FQ5-UGv8ajylobZIIH9H3QGAWV': 'https://dmsdigitalacademy.blogspot.com/2026/12/physics-study-material-tamil-medium_19.html',
    '1CpDUp7sDHsF71evIBEgp4iRbDy13FIkG': 'https://dmsdigitalacademy.blogspot.com/2026/12/physics-study-material-english-medium_19.html',
    '1srOFm2nzE_lEoz5SKVowSpW3OiUkR-OS': 'https://dmsdigitalacademy.blogspot.com/2026/12/maths-study-material-free-pdf-dms.html',
  };
/* Mapping for the 225 Model Question Papers: each Blogger post embeds its Drive file ID, so build Drive ID to Blogger post URL from the Blogger feed; View opens the post, not search. */ const BLOGGER_FEED_LINKS = {}; function loadBloggerFeedLinks() { window.__dmsBloggerFeed = function (data) { ((data && data.feed && data.feed.entry) || []).forEach(function (entry) { var alt = (entry.link || []).filter(function (l) { return l.rel === 'alternate'; })[0]; if (!alt || !alt.href) return; var html = (entry.content && entry.content.$t) || ''; var re = /drive\.google\.com\/(?:file\/d\/|uc\?[^"'<> ]*?id=)([A-Za-z0-9_-]{10,})/g; var m; while ((m = re.exec(html)) !== null) { if (!BLOGGER_FEED_LINKS[m[1]]) BLOGGER_FEED_LINKS[m[1]] = alt.href; } }); if (state.allMaterials.length) renderMaterials(); }; [1, 151, 301].forEach(function (start) { var s = document.createElement('script'); s.src = 'https://dmsdigitalacademy.blogspot.com/feeds/posts/default?alt=json-in-script&max-results=150&callback=__dmsBloggerFeed&start-index=' + start; document.head.appendChild(s); }); } function bloggerViewUrl(item) {
    const m = String(item.driveLink || '').match(/\/file\/d\/([^/]+)/);
    const mapped = m && (BLOGGER_MATERIAL_LINKS[m[1]] || BLOGGER_FEED_LINKS[m[1]]);
    if (mapped) return mapped;
    return 'https://dmsdigitalacademy.blogspot.com/search?q=' + encodeURIComponent(item.title || '12th Study Materials');
  }

  const SAMPLE_MATERIALS = [
    {
      id: 'preview-1',
      title: 'Meta Ads Fundamentals & Funnel Blueprint',
      description: 'Step-by-step guide to structuring awareness, engagement, and conversion ad campaigns for local businesses.',
      class: 'Batch A',
      subject: 'Advertising',
      type: 'PDF Notes',
      driveLink: 'https://drive.google.com/drive/my-drive',
      date: '2026-12-10T10:00:00.000Z',
    },
    {
      id: 'preview-2',
      title: 'Brand Storytelling Hook Templates',
      description: '30 proven short-form video hooks and narrative frameworks for Instagram Reels and YouTube Shorts.',
      class: 'Batch A',
      subject: 'Storytelling',
      type: 'Google Doc',
      driveLink: 'https://docs.google.com/document/u/0/',
      date: '2026-12-12T10:00:00.000Z',
    },
    {
      id: 'preview-3',
      title: 'SEO & Content Marketing Checklist',
      description: 'On-page optimization checklist, keyword research workflow, and weekly publishing tracker.',
      class: 'Beginner',
      subject: 'Digital Marketing',
      type: 'Checklist',
      driveLink: 'https://drive.google.com/drive/my-drive',
      date: '2026-12-15T10:00:00.000Z',
    },
  ];

  const state = {
    allMaterials: [],
    search: '',
    selectedClass: '',
    selectedSubject: '',
    selectedType: '',
  };

  const els = {
    header: document.getElementById('site-header'),
    navToggle: document.getElementById('nav-toggle'),
    siteNav: document.getElementById('site-nav'),
    heroForm: document.getElementById('hero-search-form'),
    heroSearch: document.getElementById('hero-search-input'),
    materialsSearch: document.getElementById('materials-search'),
    filterClass: document.getElementById('filter-class'),
    filterSubject: document.getElementById('filter-subject'),
    filterType: document.getElementById('filter-type'),
    resetBtn: document.getElementById('reset-filters-btn'),
    resultsCount: document.getElementById('results-count'),
    materialsGrid: document.getElementById('materials-grid'),
    notice: document.getElementById('public-notice'),
    contactForm: document.getElementById('contactForm'),
    contactName: document.getElementById('contact-name'),
    contactEmail: document.getElementById('contact-email'),
    contactBusiness: document.getElementById('contact-business'),
    contactMessage: document.getElementById('contact-message'),
    contactStatus: document.getElementById('contact-status'),
    backToTop: document.getElementById('back-to-top'),
    footerYear: document.getElementById('footer-year'),
  };

  function init() {
    if (els.footerYear) {
      els.footerYear.textContent = String(new Date().getFullYear());
    }
    bindNavigation();
    bindScrollEffects();
    bindRevealAnimations();
    bindFilters();
    bindContactForm();
    loadBloggerFeedLinks(); loadMaterials();
  }

  function bindNavigation() {
    if (!els.navToggle || !els.siteNav) return;

    els.navToggle.addEventListener('click', function () {
      const open = els.siteNav.classList.toggle('is-open');
      els.navToggle.setAttribute('aria-expanded', String(open));
    });

    els.siteNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        els.siteNav.classList.remove('is-open');
        els.navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function bindScrollEffects() {
    const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
    const sections = navLinks
      .map(function (link) {
        return document.querySelector(link.getAttribute('href'));
      })
      .filter(Boolean);

    function onScroll() {
      const scrollY = window.scrollY || window.pageYOffset;

      if (els.header) {
        els.header.classList.toggle('is-scrolled', scrollY > 16);
      }

      if (els.backToTop) {
        els.backToTop.classList.toggle('is-shown', scrollY > 420);
      }

      let currentId = '';
      sections.forEach(function (section) {
        const top = section.offsetTop - 130;
        if (scrollY >= top) {
          currentId = section.id;
        }
      });

      navLinks.forEach(function (link) {
        const hrefId = link.getAttribute('href').slice(1);
        link.classList.toggle('is-active', hrefId === currentId);
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (els.backToTop) {
      els.backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  function bindRevealAnimations() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  function bindFilters() {
    function syncSearch(value) {
      state.search = value;
      if (els.heroSearch && els.heroSearch.value !== value) els.heroSearch.value = value;
      if (els.materialsSearch && els.materialsSearch.value !== value) els.materialsSearch.value = value;
      renderMaterials();
    }

    if (els.heroSearch) {
      els.heroSearch.addEventListener('input', function (e) {
        syncSearch(e.target.value);
      });
    }

    if (els.materialsSearch) {
      els.materialsSearch.addEventListener('input', function (e) {
        syncSearch(e.target.value);
      });
    }

    if (els.heroForm) {
      els.heroForm.addEventListener('submit', function (e) {
        e.preventDefault();
        syncSearch(els.heroSearch ? els.heroSearch.value : '');
        const section = document.getElementById('materials');
        if (section) {
          section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    els.filterClass.addEventListener('change', function (e) {
      state.selectedClass = e.target.value;
      renderMaterials();
    });

    els.filterSubject.addEventListener('change', function (e) {
      state.selectedSubject = e.target.value;
      renderMaterials();
    });

    els.filterType.addEventListener('change', function (e) {
      state.selectedType = e.target.value;
      renderMaterials();
    });

    els.resetBtn.addEventListener('click', function () {
      state.search = '';
      state.selectedClass = '';
      state.selectedSubject = '';
      state.selectedType = '';
      if (els.heroSearch) els.heroSearch.value = '';
      if (els.materialsSearch) els.materialsSearch.value = '';
      els.filterClass.value = '';
      els.filterSubject.value = '';
      els.filterType.value = '';
      renderMaterials();
    });
  }

  function bindContactForm() {
    if (!els.contactForm) return;

    els.contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const name = els.contactName.value.trim();
      const email = els.contactEmail.value.trim();
      const mobile = document.getElementById('contact-mobile').value.trim(); const business = els.contactBusiness.value.trim();
      const message = els.contactMessage.value.trim();

      if (!name || !email || !mobile || !message) {
        showContactStatus('Please fill in all fields before sending your inquiry.', true);
        return;
      }

      window.location.href = 'https://wa.me/919976102935?text=' + encodeURIComponent(['Hello DMS, I want to start a project.', '', 'Name: ' + name, 'Email: ' + email, 'Mobile: ' + mobile, 'Business: ' + (business || '-'), 'Message / Service: ' + message].join(String.fromCharCode(10))); const subject = encodeURIComponent('New Project Inquiry from ' + name + ' (' + business + ')');
      const body = encodeURIComponent(
        'Name: ' + name + '\n' +
        'Email: ' + email + '\n' +
        'Business: ' + business + '\n\n' +
        'Project Details:\n' + message
      );
      const mailtoHref = 'mailto:dms.digitalservices1@gmail.com?subject=' + subject + '&body=' + body;

      els.contactStatus.innerHTML =
        '<div style="display:flex; flex-direction:column; gap:0.65rem; width:100%;">' +
          '<span>Thank you, <strong>' + escapeHtml(name) + '</strong>! Your inquiry is ready to send.</span>' +
          '<div>' +
            '<a href="' + escapeHtml(mailtoHref) + '" class="btn btn-primary btn-sm">Open in Email App</a>' +
          '</div>' +
        '</div>';
      els.contactStatus.classList.remove('is-error');
      els.contactStatus.classList.add('is-success');
      els.contactStatus.hidden = false;

      els.contactForm.reset();
    });
  }

  function showContactStatus(text, isError) {
    if (!els.contactStatus) return;
    els.contactStatus.textContent = text;
    els.contactStatus.classList.toggle('is-error', Boolean(isError));
    els.contactStatus.classList.toggle('is-success', !isError);
    els.contactStatus.hidden = false;
  }

  async function loadMaterials() {
    if (!isConfigured()) {
      showNotice(
        'Demo preview mode: showing sample materials. Connect your Google Apps Script Web App URL in js/config.js to display your live Google Sheet materials.',
        false
      );
      state.allMaterials = withFeaturedMaterials(SAMPLE_MATERIALS.slice());
      populateFilterOptions(state.allMaterials);
      renderMaterials();
      return;
    }

    try {
      const data = await apiGet({ action: 'list' });
      const list = Array.isArray(data.materials) ? data.materials : [];
      state.allMaterials = withFeaturedMaterials(list.filter(function (item) {
        return item && isValidGoogleDriveOrDocsUrl(item.driveLink);
      }));
      hideNotice();
      populateFilterOptions(state.allMaterials);
      renderMaterials();
    } catch (err) {
      showNotice(err.message || 'Unable to load study materials right now. Please try again shortly.', true);
      state.allMaterials = FEATURED_MATERIALS.slice();
      populateFilterOptions(state.allMaterials);
      renderMaterials();
    }
  }

  function populateFilterOptions(materials) {
    fillSelect(els.filterClass, 'All Classes', getUniqueValues(materials, 'class'));
    fillSelect(els.filterSubject, 'All Subjects', getUniqueValues(materials, 'subject'));
    fillSelect(els.filterType, 'All Types', getUniqueValues(materials, 'type'));
  }

  function getUniqueValues(items, key) {
    const set = new Set();
    items.forEach(function (item) {
      const val = String(item[key] || '').trim();
      if (val) set.add(val);
    });
    return Array.from(set).sort(function (a, b) {
      return a.localeCompare(b, undefined, { sensitivity: 'base' });
    });
  }

  function fillSelect(selectEl, defaultLabel, values) {
    const previous = selectEl.value;
    selectEl.innerHTML = '<option value="">' + escapeHtml(defaultLabel) + '</option>';
    values.forEach(function (val) {
      const option = document.createElement('option');
      option.value = val;
      option.textContent = val;
      selectEl.appendChild(option);
    });
    if (values.indexOf(previous) !== -1) {
      selectEl.value = previous;
    }
  }

  function renderMaterials() {
    const query = state.search.trim().toLowerCase();
    const filtered = state.allMaterials.filter(function (item) {
      if (state.selectedClass && item.class !== state.selectedClass) return false;
      if (state.selectedSubject && item.subject !== state.selectedSubject) return false;
      if (state.selectedType && item.type !== state.selectedType) return false;

      if (!query) return true;
      const haystack = [
        item.title,
        item.description,
        item.class,
        item.subject,
        item.type,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.indexOf(query) !== -1;
    });

    const hasActiveFilter = Boolean(
      query || state.selectedClass || state.selectedSubject || state.selectedType
    );
    els.resetBtn.hidden = !hasActiveFilter;

    els.resultsCount.textContent =
      'Showing ' +
      filtered.length +
      ' of ' +
      state.allMaterials.length +
      (state.allMaterials.length === 1 ? ' material' : ' materials');

    if (state.allMaterials.length === 0) {
      els.materialsGrid.innerHTML =
        '<div class="state-box" style="grid-column: 1 / -1;">' +
        '<h3>No study materials yet</h3>' +
        '<p>Check back soon—new notes and resources are added regularly.</p>' +
        '</div>';
      return;
    }

    if (filtered.length === 0) {
      els.materialsGrid.innerHTML =
        '<div class="state-box" style="grid-column: 1 / -1;">' +
        '<h3>No matching materials</h3>' +
        '<p>Try clearing your filters or searching with a different keyword.</p>' +
        '</div>';
      return;
    }

    els.materialsGrid.innerHTML = filtered
      .map(function (item) {
        const safeHref = escapeHtml(bloggerViewUrl(item));
        return (
          '<article class="material-card">' +
            '<div>' +
              '<div class="material-badges">' +
                '<span class="badge badge-type">' + escapeHtml(item.type) + '</span>' +
                '<span class="badge">' + escapeHtml(item.class) + '</span>' +
                '<span class="badge">' + escapeHtml(item.subject) + '</span>' +
              '</div>' +
              '<h3 class="material-title">' + escapeHtml(item.title) + '</h3>' +
              '<p class="material-desc">' + escapeHtml(item.description) + '</p>' +
            '</div>' +
            '<div class="material-footer">' +
              '<span class="material-date">' + escapeHtml(formatDate(item.date)) + '</span>' +
              '<a class="btn btn-primary btn-sm" href="' + safeHref + '" target="_blank" rel="noopener noreferrer">' +
                '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                  '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>' +
                  '<circle cx="12" cy="12" r="3"></circle>' +
                '</svg>' +
                'View' +
              '</a>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  function renderErrorState() {
    els.resultsCount.textContent = 'Could not load materials';
    els.materialsGrid.innerHTML =
      '<div class="state-box" style="grid-column: 1 / -1;">' +
      '<h3>Unable to load materials</h3>' +
      '<p>Please refresh the page or check your Google Apps Script setup.</p>' +
      '</div>';
  }

  function showNotice(message, isError) {
    els.notice.textContent = message;
    els.notice.classList.toggle('is-error', Boolean(isError));
    els.notice.hidden = false;
  }

  function hideNotice() {
    els.notice.hidden = true;
    els.notice.textContent = '';
  }

  init();
})();

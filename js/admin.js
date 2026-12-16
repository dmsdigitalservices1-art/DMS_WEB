(function () {
  'use strict';

  const {
    isConfigured,
    isValidGoogleDriveOrDocsUrl,
    escapeHtml,
    formatDate,
    apiGet,
    apiPost,
  } = window.DMSUtils;

  const TOKEN_KEY = 'dms_admin_token';

  const state = {
    token: sessionStorage.getItem(TOKEN_KEY) || '',
    materials: [],
    pendingDeleteId: null,
    search: '',
  };

  const els = {
    alert: document.getElementById('admin-alert'),
    checkingView: document.getElementById('checking-view'),
    loginView: document.getElementById('login-view'),
    dashboardView: document.getElementById('dashboard-view'),
    loginForm: document.getElementById('login-form'),
    passwordInput: document.getElementById('admin-password'),
    loginBtn: document.getElementById('login-submit-btn'),
    logoutBtn: document.getElementById('logout-btn'),
    refreshBtn: document.getElementById('refresh-btn'),
    formHeading: document.getElementById('form-heading'),
    materialForm: document.getElementById('material-form'),
    materialId: document.getElementById('material-id'),
    fieldTitle: document.getElementById('field-title'),
    fieldDescription: document.getElementById('field-description'),
    fieldClass: document.getElementById('field-class'),
    fieldSubject: document.getElementById('field-subject'),
    fieldType: document.getElementById('field-type'),
    fieldDriveLink: document.getElementById('field-drive-link'),
    saveBtn: document.getElementById('save-material-btn'),
    cancelEditBtn: document.getElementById('cancel-edit-btn'),
    adminSearch: document.getElementById('admin-search'),
    adminCount: document.getElementById('admin-count'),
    adminList: document.getElementById('admin-materials-list'),
    classSuggestions: document.getElementById('class-suggestions'),
    subjectSuggestions: document.getElementById('subject-suggestions'),
    typeSuggestions: document.getElementById('type-suggestions'),
    deleteModal: document.getElementById('delete-modal'),
    deleteModalBody: document.getElementById('delete-modal-body'),
    cancelDeleteBtn: document.getElementById('cancel-delete-btn'),
    confirmDeleteBtn: document.getElementById('confirm-delete-btn'),
    footerYear: document.getElementById('footer-year'),
  };

  async function init() {
    if (els.footerYear) {
      els.footerYear.textContent = String(new Date().getFullYear());
    }

    bindEvents();

    if (!isConfigured()) {
      showView('login');
      els.loginBtn.disabled = true;
      showAlert(
        'Backend not connected yet. Paste your Google Apps Script Web App URL into js/config.js first.',
        'error'
      );
      return;
    }

    if (state.token) {
      showView('checking');
      try {
        await apiPost({ action: 'verify', token: state.token });
        showView('dashboard');
        await loadMaterials();
      } catch (_) {
        clearSession();
        showView('login');
      }
    } else {
      showView('login');
    }
  }

  function bindEvents() {
    els.loginForm.addEventListener('submit', handleLogin);
    els.logoutBtn.addEventListener('click', handleLogout);
    els.refreshBtn.addEventListener('click', function () {
      loadMaterials(true);
    });
    els.materialForm.addEventListener('submit', handleSaveMaterial);
    els.cancelEditBtn.addEventListener('click', resetForm);
    els.adminSearch.addEventListener('input', function (e) {
      state.search = e.target.value;
      renderList();
    });

    // Event delegation for Edit / Delete buttons inside the admin list
    els.adminList.addEventListener('click', function (e) {
      const editBtn = e.target.closest('[data-action="edit"]');
      if (editBtn) {
        startEdit(editBtn.getAttribute('data-id'));
        return;
      }
      const deleteBtn = e.target.closest('[data-action="delete"]');
      if (deleteBtn) {
        openDeleteModal(deleteBtn.getAttribute('data-id'));
      }
    });

    els.cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    els.confirmDeleteBtn.addEventListener('click', handleConfirmDelete);
    els.deleteModal.addEventListener('click', function (e) {
      if (e.target === els.deleteModal) {
        closeDeleteModal();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && els.deleteModal.classList.contains('is-open')) {
        closeDeleteModal();
      }
    });
  }

  function showView(name) {
    els.checkingView.hidden = name !== 'checking';
    els.loginView.hidden = name !== 'login';
    els.dashboardView.hidden = name !== 'dashboard';
    els.logoutBtn.hidden = name !== 'dashboard';
  }

  function clearSession() {
    state.token = '';
    sessionStorage.removeItem(TOKEN_KEY);
  }

  async function handleLogin(e) {
    e.preventDefault();
    hideAlert();

    const password = els.passwordInput.value;
    if (!password) {
      showAlert('Please enter your admin password.', 'error');
      return;
    }

    els.loginBtn.disabled = true;
    els.loginBtn.textContent = 'Checking...';

    try {
      const data = await apiPost({ action: 'login', password: password });
      state.token = data.token;
      sessionStorage.setItem(TOKEN_KEY, state.token);
      els.passwordInput.value = '';
      showView('dashboard');
      showAlert('Logged in successfully.', 'success');
      await loadMaterials();
    } catch (err) {
      showAlert(err.message || 'Login failed.', 'error');
    } finally {
      els.loginBtn.disabled = false;
      els.loginBtn.textContent = 'Log In';
    }
  }

  async function handleLogout() {
    const tokenToInvalidate = state.token;
    clearSession();
    resetForm();
    showView('login');
    showAlert('You have been logged out.', 'success');

    if (tokenToInvalidate && isConfigured()) {
      try {
        await apiPost({ action: 'logout', token: tokenToInvalidate });
      } catch (_) {
        // Ignore network errors during logout cleanup
      }
    }
  }

  async function loadMaterials(showSuccessToast) {
    els.refreshBtn.disabled = true;
    try {
      const data = await apiGet({ action: 'list' });
      state.materials = Array.isArray(data.materials) ? data.materials : [];
      updateDatalists();
      renderList();
      if (showSuccessToast) {
        showAlert('Materials list refreshed.', 'success');
      }
    } catch (err) {
      showAlert(err.message || 'Failed to load materials.', 'error');
    } finally {
      els.refreshBtn.disabled = false;
    }
  }

  function updateDatalists() {
    fillDatalist(els.classSuggestions, state.materials, 'class', []);
    fillDatalist(els.subjectSuggestions, state.materials, 'subject', []);
    fillDatalist(els.typeSuggestions, state.materials, 'type', [
      'PDF Notes',
      'Google Doc',
      'Slides',
      'Worksheet',
      'Checklist',
    ]);
  }

  function fillDatalist(datalistEl, items, key, defaults) {
    const set = new Set(defaults);
    items.forEach(function (item) {
      const val = String(item[key] || '').trim();
      if (val) set.add(val);
    });
    datalistEl.innerHTML = '';
    Array.from(set)
      .sort()
      .forEach(function (val) {
        const opt = document.createElement('option');
        opt.value = val;
        datalistEl.appendChild(opt);
      });
  }

  async function handleSaveMaterial(e) {
    e.preventDefault();
    hideAlert();

    const id = els.materialId.value.trim();
    const material = {
      title: els.fieldTitle.value.trim(),
      description: els.fieldDescription.value.trim(),
      class: els.fieldClass.value.trim(),
      subject: els.fieldSubject.value.trim(),
      type: els.fieldType.value.trim(),
      driveLink: els.fieldDriveLink.value.trim(),
    };

    if (
      !material.title ||
      !material.description ||
      !material.class ||
      !material.subject ||
      !material.type ||
      !material.driveLink
    ) {
      showAlert('Please fill in all required fields.', 'error');
      return;
    }

    if (!isValidGoogleDriveOrDocsUrl(material.driveLink)) {
      showAlert(
        'Invalid link. Only Google Drive (https://drive.google.com/...) or Google Docs (https://docs.google.com/...) links are allowed.',
        'error'
      );
      els.fieldDriveLink.focus();
      return;
    }

    const isEditing = Boolean(id);
    els.saveBtn.disabled = true;
    els.saveBtn.textContent = isEditing ? 'Saving...' : 'Adding...';

    try {
      if (isEditing) {
        await apiPost({
          action: 'update',
          token: state.token,
          id: id,
          material: material,
        });
        showAlert('Material updated successfully.', 'success');
      } else {
        await apiPost({
          action: 'create',
          token: state.token,
          material: material,
        });
        showAlert('New material added successfully.', 'success');
      }
      resetForm();
      await loadMaterials();
    } catch (err) {
      if (err.unauthorized) {
        handleExpiredSession(err.message);
        return;
      }
      showAlert(err.message || 'Could not save material.', 'error');
    } finally {
      els.saveBtn.disabled = false;
      els.saveBtn.textContent = els.materialId.value ? 'Save Changes' : 'Add Material';
    }
  }

  function startEdit(id) {
    const item = state.materials.find(function (m) {
      return m.id === id;
    });
    if (!item) return;

    els.materialId.value = item.id;
    els.fieldTitle.value = item.title;
    els.fieldDescription.value = item.description;
    els.fieldClass.value = item.class;
    els.fieldSubject.value = item.subject;
    els.fieldType.value = item.type;
    els.fieldDriveLink.value = item.driveLink;

    els.formHeading.textContent = 'Edit Material';
    els.saveBtn.textContent = 'Save Changes';
    els.cancelEditBtn.hidden = false;

    els.materialForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    els.fieldTitle.focus();
  }

  function resetForm() {
    els.materialForm.reset();
    els.materialId.value = '';
    els.formHeading.textContent = 'Add New Material';
    els.saveBtn.textContent = 'Add Material';
    els.cancelEditBtn.hidden = true;
  }

  function openDeleteModal(id) {
    const item = state.materials.find(function (m) {
      return m.id === id;
    });
    if (!item) return;

    state.pendingDeleteId = id;
    els.deleteModalBody.textContent =
      'Are you sure you want to delete "' +
      item.title +
      '"? This removes it from your Google Sheet and cannot be undone.';
    els.deleteModal.classList.add('is-open');
    els.cancelDeleteBtn.focus();
  }

  function closeDeleteModal() {
    state.pendingDeleteId = null;
    els.deleteModal.classList.remove('is-open');
    els.confirmDeleteBtn.disabled = false;
    els.confirmDeleteBtn.textContent = 'Yes, Delete';
  }

  async function handleConfirmDelete() {
    const id = state.pendingDeleteId;
    if (!id) return;

    els.confirmDeleteBtn.disabled = true;
    els.confirmDeleteBtn.textContent = 'Deleting...';

    try {
      await apiPost({
        action: 'delete',
        token: state.token,
        id: id,
      });
      if (els.materialId.value === id) {
        resetForm();
      }
      closeDeleteModal();
      showAlert('Material deleted successfully.', 'success');
      await loadMaterials();
    } catch (err) {
      closeDeleteModal();
      if (err.unauthorized) {
        handleExpiredSession(err.message);
        return;
      }
      showAlert(err.message || 'Could not delete material.', 'error');
    }
  }

  function renderList() {
    const query = state.search.trim().toLowerCase();
    const filtered = state.materials.filter(function (item) {
      if (!query) return true;
      return [item.title, item.description, item.class, item.subject, item.type]
        .join(' ')
        .toLowerCase()
        .indexOf(query) !== -1;
    });

    els.adminCount.textContent = String(state.materials.length);

    if (state.materials.length === 0) {
      els.adminList.innerHTML =
        '<div class="state-box">' +
        '<h3>No materials added yet</h3>' +
        '<p>Use the form to add your first study material.</p>' +
        '</div>';
      return;
    }

    if (filtered.length === 0) {
      els.adminList.innerHTML =
        '<div class="state-box">' +
        '<h3>No matching materials</h3>' +
        '<p>Try a different search keyword.</p>' +
        '</div>';
      return;
    }

    els.adminList.innerHTML = filtered
      .map(function (item) {
        const safeHref = isValidGoogleDriveOrDocsUrl(item.driveLink)
          ? escapeHtml(item.driveLink)
          : '#';
        const safeId = escapeHtml(item.id);
        return (
          '<article class="admin-item">' +
            '<div class="admin-item-head">' +
              '<div class="material-badges" style="margin-bottom: 0.25rem;">' +
                '<span class="badge badge-type">' + escapeHtml(item.type) + '</span>' +
                '<span class="badge">' + escapeHtml(item.class) + '</span>' +
                '<span class="badge">' + escapeHtml(item.subject) + '</span>' +
              '</div>' +
              '<h3 class="admin-item-title">' + escapeHtml(item.title) + '</h3>' +
              '<p class="admin-item-desc">' + escapeHtml(item.description) + '</p>' +
            '</div>' +
            '<div class="admin-item-actions">' +
              '<span class="material-date">Added ' + escapeHtml(formatDate(item.date)) + '</span>' +
              '<div class="admin-btn-group">' +
                '<a href="' + safeHref + '" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Open Link</a>' +
                '<button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="' + safeId + '">Edit</button>' +
                '<button type="button" class="btn btn-icon-danger btn-sm" data-action="delete" data-id="' + safeId + '">Delete</button>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  function handleExpiredSession(message) {
    clearSession();
    resetForm();
    showView('login');
    showAlert(message || 'Your session expired. Please log in again.', 'error');
  }

  function showAlert(message, type) {
    els.alert.textContent = message;
    els.alert.classList.remove('is-error', 'is-success');
    if (type === 'error') els.alert.classList.add('is-error');
    if (type === 'success') els.alert.classList.add('is-success');
    els.alert.hidden = false;
    els.alert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function hideAlert() {
    els.alert.hidden = true;
    els.alert.textContent = '';
    els.alert.classList.remove('is-error', 'is-success');
  }

  init();
})();

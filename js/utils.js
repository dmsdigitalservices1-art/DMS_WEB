/**
 * Shared utility helpers for DMS Public & Admin pages
 */
window.DMSUtils = (function () {
  'use strict';

  function getApiUrl() {
    const raw = (window.DMS_CONFIG && window.DMS_CONFIG.APPS_SCRIPT_URL) || '';
    const trimmed = String(raw).trim();
    if (!trimmed || trimmed === 'PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE') {
      return '';
    }
    return trimmed;
  }

  function isConfigured() {
    return /^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/i.test(getApiUrl());
  }

  /**
   * Validates that a URL is strictly a Google Drive or Google Docs HTTPS link.
   */
  function isValidGoogleDriveOrDocsUrl(url) {
    if (typeof url !== 'string') return false;
    const trimmed = url.trim();
    if (!trimmed || trimmed.length > 2048) return false;
    return /^https:\/\/(drive|docs)\.google\.com\/[^\s]+$/i.test(trimmed);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(isoString) {
    if (!isoString) return 'Recent';
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return String(isoString);
    return d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  async function apiGet(params) {
    const baseUrl = getApiUrl();
    if (!baseUrl) {
      throw new Error('Backend URL is not configured in js/config.js.');
    }
    const url = new URL(baseUrl);
    if (params && typeof params === 'object') {
      Object.keys(params).forEach(function (k) {
        url.searchParams.set(k, params[k]);
      });
    }

    const res = await fetch(url.toString(), {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error('Network error (' + res.status + '). Please try again.');
    }
    const data = await res.json();
    if (!data || data.ok === false) {
      throw new Error((data && data.error) || 'Request failed.');
    }
    return data;
  }

  async function apiPost(payload) {
    const baseUrl = getApiUrl();
    if (!baseUrl) {
      throw new Error('Backend URL is not configured in js/config.js.');
    }

    // Use text/plain to prevent CORS preflight OPTIONS requests, which Apps Script does not handle.
    const res = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload || {}),
    });

    if (!res.ok) {
      throw new Error('Network error (' + res.status + '). Please try again.');
    }
    const data = await res.json();
    if (!data || data.ok === false) {
      const err = new Error((data && data.error) || 'Request failed.');
      err.unauthorized = Boolean(data && data.unauthorized);
      throw err;
    }
    return data;
  }

  return {
    getApiUrl: getApiUrl,
    isConfigured: isConfigured,
    isValidGoogleDriveOrDocsUrl: isValidGoogleDriveOrDocsUrl,
    escapeHtml: escapeHtml,
    formatDate: formatDate,
    apiGet: apiGet,
    apiPost: apiPost,
  };
})();

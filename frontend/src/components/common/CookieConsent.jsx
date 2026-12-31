import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import Modal from './Modal';

export const COOKIE_CONSENT_KEY = 'hylire_cookie_consent';
export const OPEN_COOKIE_SETTINGS_EVENT = 'hylire:open-cookie-settings';

export const getCookieConsent = () => {
  try {
    const raw = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.updatedAt) {
      return {
        essential: true,
        preferences: Boolean(parsed.preferences),
        analytics: Boolean(parsed.analytics),
        updatedAt: parsed.updatedAt
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
};

export const saveCookieConsent = (choices) => {
  const payload = {
    essential: true,
    preferences: Boolean(choices.preferences),
    analytics: Boolean(choices.analytics),
    updatedAt: new Date().toISOString()
  };
  try {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent('hylire:cookie-consent-updated', { detail: payload }));
  } catch {
    // Ignore storage write errors
  }
  return payload;
};

export const hasCookieConsent = (category = 'essential') => {
  if (category === 'essential') return true;
  const consent = getCookieConsent();
  if (!consent) return true; // Default UX until user explicitly opts out
  return Boolean(consent[category]);
};

export const openCookieSettings = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
  }
};

const CookieConsent = () => {
  const [stored, setStored] = useState(() => getCookieConsent());
  const [showBanner, setShowBanner] = useState(() => !getCookieConsent());
  const [showModal, setShowModal] = useState(false);
  const [draftPreferences, setDraftPreferences] = useState(() => stored?.preferences ?? true);
  const [draftAnalytics, setDraftAnalytics] = useState(() => stored?.analytics ?? false);

  const openModal = useCallback(() => {
    const current = getCookieConsent();
    setDraftPreferences(current ? current.preferences : true);
    setDraftAnalytics(current ? current.analytics : false);
    setShowModal(true);
  }, []);

  useEffect(() => {
    const onOpen = () => openModal();
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpen);
  }, [openModal]);

  const applyConsent = (choices) => {
    const saved = saveCookieConsent(choices);
    setStored(saved);
    setShowBanner(false);
    setShowModal(false);
  };

  const handleAcceptAll = () => applyConsent({ preferences: true, analytics: true });
  const handleRejectOptional = () => applyConsent({ preferences: false, analytics: false });
  const handleSaveCustom = () =>
    applyConsent({ preferences: draftPreferences, analytics: draftAnalytics });

  return (
    <>
      {showBanner && !showModal && (
        <aside
          className="cookie-banner"
          role="region"
          aria-label="Cookie permission notice"
        >
          <div className="cookie-banner-inner">
            <div className="cookie-banner-copy">
              <div className="cookie-banner-title">
                <Cookie size={16} strokeWidth={1.9} className="cookie-accent-icon" aria-hidden="true" />
                <span>Cookies &amp; Local Storage</span>
              </div>
              <p className="cookie-banner-text">
                Hylire uses essential storage to keep you signed in and protect your workspace,
                plus optional preferences for theme and layout settings. Review our{' '}
                <Link to="/privacy-policy" className="cookie-inline-link">
                  Privacy Policy
                </Link>{' '}
                and{' '}
                <Link to="/terms" className="cookie-inline-link">
                  Terms &amp; Conditions
                </Link>
                .
              </p>
            </div>

            <div className="cookie-banner-actions">
              <button
                type="button"
                className="dash-btn-outline"
                onClick={openModal}
              >
                <SlidersHorizontal size={13} aria-hidden="true" />
                <span>Customize</span>
              </button>
              <button
                type="button"
                className="dash-btn-outline"
                onClick={handleRejectOptional}
              >
                Reject Optional
              </button>
              <button
                type="button"
                className="dash-btn-copper"
                onClick={handleAcceptAll}
              >
                Accept All
              </button>
            </div>
          </div>
        </aside>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} maxWidth={560} zIndex={11000}>
        <div className="cookie-modal">
          <div className="cookie-modal-head">
            <div>
              <div className="cookie-modal-title-row">
                <ShieldCheck size={19} strokeWidth={1.9} className="cookie-accent-icon" aria-hidden="true" />
                <h2 className="cookie-modal-title">Cookie &amp; Storage Preferences</h2>
              </div>
              <p className="cookie-modal-sub">
                Choose which browser storage categories Hylire may use. You can update these
                choices at any time.
              </p>
            </div>
            <button
              type="button"
              className="ops-modal-close"
              onClick={() => setShowModal(false)}
              aria-label="Close cookie preferences"
            >
              <X size={16} />
            </button>
          </div>

          <div className="cookie-pref-list">
            <div className="cookie-pref-item">
              <div className="cookie-pref-copy">
                <div className="cookie-pref-name">
                  <span>Essential Storage</span>
                  <span className="dash-pill is-success">Always Active</span>
                </div>
                <p className="cookie-pref-desc">
                  Required for authentication tokens, session continuity, route protection, and
                  storing your cookie consent preference.
                </p>
              </div>
              <label className="cookie-switch is-locked" aria-label="Essential storage always active">
                <input type="checkbox" checked disabled />
                <span className="cookie-switch-track" />
              </label>
            </div>

            <div className="cookie-pref-item">
              <div className="cookie-pref-copy">
                <div className="cookie-pref-name">
                  <span>Functional &amp; Preferences</span>
                </div>
                <p className="cookie-pref-desc">
                  Remembers your chosen interface theme (Dark, Light, or Cream), sidebar layout,
                  and active estimator tab between visits.
                </p>
              </div>
              <label className="cookie-switch">
                <input
                  type="checkbox"
                  checked={draftPreferences}
                  onChange={(e) => setDraftPreferences(e.target.checked)}
                />
                <span className="cookie-switch-track" />
              </label>
            </div>

            <div className="cookie-pref-item">
              <div className="cookie-pref-copy">
                <div className="cookie-pref-name">
                  <span>Analytics &amp; Performance</span>
                </div>
                <p className="cookie-pref-desc">
                  Allows basic aggregate performance diagnostics to help improve page speed and
                  estimation workflow reliability.
                </p>
              </div>
              <label className="cookie-switch">
                <input
                  type="checkbox"
                  checked={draftAnalytics}
                  onChange={(e) => setDraftAnalytics(e.target.checked)}
                />
                <span className="cookie-switch-track" />
              </label>
            </div>
          </div>

          {stored?.updatedAt && (
            <p className="cookie-updated-note">
              Last saved:{' '}
              {new Date(stored.updatedAt).toLocaleString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          )}

          <div className="cookie-modal-actions">
            <button
              type="button"
              className="dash-btn-outline"
              onClick={handleRejectOptional}
            >
              Reject Optional
            </button>
            <div className="cookie-modal-actions-right">
              <button
                type="button"
                className="dash-btn-outline"
                onClick={handleSaveCustom}
              >
                Save Preferences
              </button>
              <button
                type="button"
                className="dash-btn-copper"
                onClick={handleAcceptAll}
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default CookieConsent;

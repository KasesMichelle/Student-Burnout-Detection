import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { deactivateAccount, deleteAccount } from '../services/api';
import './Settings.css';

export default function Settings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [confirmAction, setConfirmAction] = useState(null); // 'deactivate' | 'delete' | null
  const [confirmText, setConfirmText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function openConfirm(action) {
    setConfirmAction(action);
    setConfirmText('');
    setError('');
  }

  async function handleConfirm() {
    if (confirmText.trim().toLowerCase() !== user?.email?.toLowerCase()) {
      setError('Type your email exactly as shown to confirm.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      if (confirmAction === 'deactivate') {
        await deactivateAccount();
      } else {
        await deleteAccount();
      }
      logout();
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Try again.');
      setBusy(false);
    }
  }

  return (
    <>
      <Navbar />
      <div className="settings-page">
        <div className="settings-hero">
          <p className="settings-eyebrow">Account</p>
          <h1>Settings</h1>
        </div>

        <div className="card settings-card">
          <p className="section-title">Profile</p>
          <div className="settings-row">
            <span className="settings-label">Name</span>
            <span>{user?.full_name}</span>
          </div>
          <div className="settings-row">
            <span className="settings-label">Email</span>
            <span>{user?.email}</span>
          </div>
        </div>

        <div className="card settings-card danger-zone">
          <p className="section-title">Danger zone</p>
          <p className="settings-desc">
            You don't need the admin's help to manage your own account. These actions apply
            immediately and sign you out.
          </p>

          <div className="danger-row">
            <div>
              <p className="danger-title">Deactivate account</p>
              <p className="danger-desc">
                Disables your login. Your history is kept — an admin can reactivate it later.
              </p>
            </div>
            <button className="btn-ghost" onClick={() => openConfirm('deactivate')}>Deactivate</button>
          </div>

          <div className="danger-row">
            <div>
              <p className="danger-title">Delete account permanently</p>
              <p className="danger-desc">
                Removes your account and all assessments, appointments and notifications. This
                cannot be undone.
              </p>
            </div>
            <button className="btn-danger" onClick={() => openConfirm('delete')}>Delete account</button>
          </div>
        </div>
      </div>

      {confirmAction && (
        <div className="modal-overlay" onClick={() => !busy && setConfirmAction(null)}>
          <div className="modal-box card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{confirmAction === 'deactivate' ? 'Deactivate your account?' : 'Delete your account?'}</h3>
              <button className="modal-close" onClick={() => setConfirmAction(null)}>✕</button>
            </div>

            <p className="modal-warn">
              {confirmAction === 'deactivate'
                ? 'You will be signed out and unable to log in until an admin reactivates your account.'
                : 'This permanently erases your account and everything tied to it. This cannot be undone.'}
            </p>

            {error && <div className="alert error">{error}</div>}

            <div className="field">
              <label>Type your email to confirm: {user?.email}</label>
              <input
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder={user?.email}
                autoFocus
              />
            </div>

            <div className="modal-actions">
              <button className="btn-ghost" onClick={() => setConfirmAction(null)} disabled={busy}>Cancel</button>
              <button className="btn-danger" onClick={handleConfirm} disabled={busy}>
                {busy ? <span className="spinner" /> : null}
                {confirmAction === 'deactivate' ? 'Deactivate' : 'Delete permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

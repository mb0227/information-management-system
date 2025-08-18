'use client';

import { useEffect, useState } from 'react';

export default function Settings() {
  const [user, setUser] = useState(null);
  const [step, setStep] = useState(1); 
  const [currentPassword, setCurrentPassword] = useState('');
  const [currentPasswordVisible, setCurrentPasswordVisible] = useState(false);
  const [currentPasswordError, setCurrentPasswordError] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordVisible, setNewPasswordVisible] = useState(false);
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [confirmNewPasswordVisible, setConfirmNewPasswordVisible] = useState(false);
  const [newPasswordError, setNewPasswordError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(data => {
        if (data.user) setUser(data.user);
      });
  }, []);

  async function handleCurrentPassword(e) {
    e.preventDefault();
    setCurrentPasswordError('');
    setSubmitting(true);
    setSuccess('');
    const res = await fetch('/api/auth/verify-password', {
      method: 'POST',
      body: JSON.stringify({ password: currentPassword }),
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok || !data.valid) {
      setCurrentPasswordError('Incorrect password.');
      return;
    }
    setStep(2);
  }

  async function handleNewPassword(e) {
    e.preventDefault();
    setNewPasswordError('');
    setSuccess('');
    if (newPassword !== confirmNewPassword) {
      setNewPasswordError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ oldPassword: currentPassword, newPassword }),
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setNewPasswordError(data.error || 'Could not change password');
      return;
    }
    setSuccess('Password changed successfully!');
    setStep(1);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
  }

  return (
    <div className="max-w-lg mx-auto bg-white shadow rounded p-6 mt-8">
      <h1 className="text-2xl font-bold text-indigo-700 mb-6">Settings</h1>
      {user ? (
        <>
          <div className="mb-8">
            <label className="text-gray-600 font-semibold block mb-1">Email</label>
            <input
              type="text"
              value={user.email}
              disabled
              className="w-full border bg-gray-100 rounded px-3 py-2 text-gray-700 font-mono"
            />
          </div>
          {success && <div className="mb-4 text-green-700 bg-green-50 rounded px-4 py-2">{success}</div>}
          {step === 1 && (
            <form onSubmit={handleCurrentPassword}>
              <label className="block mb-2 font-semibold text-gray-700">Confirm your password to change password</label>
              <div className="relative mb-2">
                <input
                  type={currentPasswordVisible ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                  className="w-full border rounded px-3 py-2 pr-10"
                  required
                  minLength={1}
                  placeholder="Current Password"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  className="absolute inset-y-0 right-2 flex items-center text-gray-400"
                  onClick={() => setCurrentPasswordVisible(v => !v)}
                >
                  {currentPasswordVisible ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" 
                      viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-5.523 0-10-4.477-10-10a9.958 9.958 0 013.7-7.684m6.3 2.684c.828 0 1.5.895 1.5 2s-.672 2-1.5 2-1.5-.895-1.5-2 .672-2 1.5-2z" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" 
                      viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0zm4.243 4.243A9.969 9.969 0 0021 12c0-5.523-4.477-10-10-10a9.969 9.969 0 00-7.243 2.757M3.51 3.51l16.98 16.98" />
                    </svg>
                  )}
                </button>
              </div>
              {currentPasswordError && <div className="mb-2 text-red-600">{currentPasswordError}</div>}
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 font-semibold shadow"
                disabled={submitting}
              >
                {submitting ? 'Checking...' : 'Confirm Password'}
              </button>
            </form>
          )}
          {step === 2 && (
            <form onSubmit={handleNewPassword}>
              <label className="block mb-2 font-semibold text-gray-700">Enter new password</label>
              <div className="relative mb-2">
                <input
                  type={newPasswordVisible ? 'text' : 'password'}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="w-full border rounded px-3 py-2 pr-10"
                  required
                  placeholder="New Password"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  className="absolute inset-y-0 right-2 flex items-center text-gray-400"
                  onClick={() => setNewPasswordVisible(v => !v)}
                >
                  {newPasswordVisible ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" 
                      viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-5.523 0-10-4.477-10-10a9.958 9.958 0 013.7-7.684m6.3 2.684c.828 0 1.5.895 1.5 2s-.672 2-1.5 2-1.5-.895-1.5-2 .672-2 1.5-2z" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" 
                      viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0zm4.243 4.243A9.969 9.969 0 0021 12c0-5.523-4.477-10-10-10a9.969 9.969 0 00-7.243 2.757M3.51 3.51l16.98 16.98" />
                    </svg>
                  )}
                </button>
              </div>
              <div className="relative mb-2">
                <input
                  type={confirmNewPasswordVisible ? 'text' : 'password'}
                  value={confirmNewPassword}
                  onChange={e => setConfirmNewPassword(e.target.value)}
                  className="w-full border rounded px-3 py-2 pr-10"
                  required
                  placeholder="Confirm New Password"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  className="absolute inset-y-0 right-2 flex items-center text-gray-400"
                  onClick={() => setConfirmNewPasswordVisible(v => !v)}
                >
                  {confirmNewPasswordVisible ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" 
                      viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-5.523 0-10-4.477-10-10a9.958 9.958 0 013.7-7.684m6.3 2.684c.828 0 1.5.895 1.5 2s-.672 2-1.5 2-1.5-.895-1.5-2 .672-2 1.5-2z" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" 
                      viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0zm4.243 4.243A9.969 9.969 0 0021 12c0-5.523-4.477-10-10-10a9.969 9.969 0 00-7.243 2.757M3.51 3.51l16.98 16.98" />
                    </svg>
                  )}
                </button>
              </div>
              {newPasswordError && <div className="mb-2 text-red-600">{newPasswordError}</div>}
              <div className="flex gap-4">
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 font-semibold shadow"
                  disabled={submitting}
                >
                  {submitting ? 'Updating...' : 'Change Password'}
                </button>
                <button
                  type="button"
                  className="flex-1 bg-gray-200 text-gray-800 py-2 rounded hover:bg-gray-300 font-semibold shadow"
                  onClick={() => {
                    setStep(1);
                    setSuccess('');
                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmNewPassword('');
                  }}
                  disabled={submitting}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </>
      ) : (
        <div className="text-gray-500">Loading...</div>
      )}
    </div>
  );
}
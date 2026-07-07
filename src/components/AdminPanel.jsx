import { useState } from 'react';
import { fetchRegistrations } from '../lib/api.js';

export default function AdminPanel({ type, statCards, tableHeaders, renderRows, toCsvRows, csvFilename }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [records, setRecords] = useState([]);
  const [loadError, setLoadError] = useState('');

  async function handleLogin() {
    setError('');
    setChecking(true);
    const result = await fetchRegistrations(type, password);
    setChecking(false);

    if (result.ok) {
      setRecords(result.records);
      setLoggedIn(true);
    } else if (result.unauthorized) {
      setError('Incorrect password.');
    } else {
      // Show the panel anyway with a load error, same behavior as before
      setLoadError(result.error || 'Could not load entries.');
      setLoggedIn(true);
    }
  }

  function downloadCsv() {
    const rows = [tableHeaders, ...toCsvRows(records)];
    const csv = rows
      .map((row) => row.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = csvFilename;
    a.click();
  }

  if (!loggedIn) {
    return (
      <div className="card">
        <label>Organizer password</label>
        <div className="admin-login">
          <input
            type="text"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          />
          <button onClick={handleLogin} disabled={checking}>
            {checking ? 'Checking...' : 'View entries'}
          </button>
        </div>
        <div className="err">{error}</div>
        <p className="lock-note">
          {/* This password is checked on the server (Cloudflare Worker), not just in this page &mdash;
          no one can view or download entries without it, and the JSONBin key itself is never
          present anywhere in this app. */}
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      {loadError ? (
        <p>{loadError}</p>
      ) : (
        <>
          <div className="stat-row">{statCards(records)}</div>
          <button className="csv-btn" onClick={downloadCsv}>
            Download CSV
          </button>
          <div style={{ overflowX: 'auto' }}>
            <table className="reg-table">
              <thead>
                <tr>
                  {tableHeaders.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>{renderRows(records)}</tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

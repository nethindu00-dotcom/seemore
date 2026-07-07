import { useState } from 'react';
import { Link } from 'react-router-dom';
import TournamentHeader from '../components/TournamentHeader.jsx';
import ConfigWarning from '../components/ConfigWarning.jsx';
import AdminPanel from '../components/AdminPanel.jsx';
import { submitRegistration } from '../lib/api.js';

const CATEGORIES = ['MS', 'WS', 'XD', '+40MS', '+40WS'];
const DOUBLES = ['XD'];

function emptyEntry() {
  return { name: '', category: '', partner: '', age: '' };
}

export default function IndividualRegistration() {
  const [tab, setTab] = useState('register');
  const [company, setCompany] = useState('');
  const [entries, setEntries] = useState(Array.from({ length: 3 }, emptyEntry));
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null); // { id, company, count }

  function updateEntry(i, field, value) {
    setEntries((prev) =>
      prev.map((p, idx) => {
        if (idx !== i) return p;
        const next = { ...p, [field]: value };
        if (field === 'category' && !DOUBLES.includes(value)) next.partner = '';
        return next;
      })
    );
  }

  function addEntry() {
    setEntries((prev) => [...prev, emptyEntry()]);
  }

  function removeEntry(i) {
    setEntries((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleSubmit() {
    setError('');
    const filled = entries.filter((p) => p.name.trim());

    if (!company.trim()) {
      setError('Please enter the company name.');
      return;
    }
    if (filled.length === 0) {
      setError('Please add at least one player.');
      return;
    }
    if (filled.some((p) => !p.category)) {
      setError('Please select a category for every player.');
      return;
    }
    if (filled.some((p) => DOUBLES.includes(p.category) && !p.partner.trim())) {
      setError('Please enter a partner name for XD entries.');
      return;
    }

    const id = 'I-' + Date.now().toString(36).toUpperCase();
    const record = {
      type: 'individual',
      id,
      company: company.trim(),
      players: filled,
      contactName: contactName.trim(),
      contactPhone: contactPhone.trim(),
      submittedAt: new Date().toISOString()
    };

    setSubmitting(true);
    try {
      await submitRegistration('individual', record);
      setSuccess({ id, company: company.trim(), count: filled.length });
    } catch (e) {
      setError('Could not save your registration. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setCompany('');
    setEntries(Array.from({ length: 3 }, emptyEntry));
    setContactName('');
    setContactPhone('');
    setSuccess(null);
    setError('');
  }

  return (
    <div className="wrap">
      <TournamentHeader />
      <ConfigWarning />

      <div className="tabs">
        <div className={`tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>
          Individual registration
        </div>
        <div className={`tab ${tab === 'admin' ? 'active' : ''}`} onClick={() => setTab('admin')}>
          Organizer view
        </div>
      </div>

      {tab === 'register' && (
        <div className="card">
          {!success ? (
            <>
              <p className="hint">
                Register players from your company for the Individual Event (1st August day,
                Ceyline members only).
              </p>
              <div className="cat-legend">
                MS &ndash; Open Men&rsquo;s Singles &bull; WS &ndash; Open Women&rsquo;s Singles
                &bull; XD &ndash; Mixed Doubles &bull; +40MS &ndash; Over 40 Men&rsquo;s Singles
                &bull; +40WS &ndash; Over 40 Women&rsquo;s Singles
              </div>

              <label>Company name *</label>
              <input
                type="text"
                placeholder="e.g. Ceyline Shipping Agencies"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />

              <div className="section-title">Players</div>
              {entries.map((p, i) => (
                <div className="player-card" key={i}>
                  <div className="num">Player {i + 1}</div>
                  <button className="rm-btn" aria-label="Remove player" onClick={() => removeEntry(i)}>
                    &times;
                  </button>
                  <div className="player-grid">
                    <input
                      type="text"
                      placeholder="Full name (with familiar name)"
                      value={p.name}
                      onChange={(e) => updateEntry(i, 'name', e.target.value)}
                    />
                    <select value={p.category} onChange={(e) => updateEntry(i, 'category', e.target.value)}>
                      <option value="">Category</option>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      placeholder="Age"
                      value={p.age}
                      onChange={(e) => updateEntry(i, 'age', e.target.value)}
                    />
                    {DOUBLES.includes(p.category) && (
                      <input
                        type="text"
                        placeholder="Partner name (for mixed doubles)"
                        className="partner-cell"
                        value={p.partner}
                        onChange={(e) => updateEntry(i, 'partner', e.target.value)}
                      />
                    )}
                  </div>
                </div>
              ))}
              <button className="add-btn" onClick={addEntry}>
                + Add player
              </button>

              <div className="section-title">Contact person</div>
              <div className="grid2">
                <div>
                  <label>Contact person name</label>
                  <input type="text" placeholder="Full name" value={contactName} onChange={(e) => setContactName(e.target.value)} />
                </div>
                <div>
                  <label>Contact person number</label>
                  <input type="tel" placeholder="07X XXX XXXX" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
                </div>
              </div>

              <div className="err">{error}</div>
              <button className="submit-btn" onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit individual registration'}
              </button>
            </>
          ) : (
            <div className="success">
              <div style={{ fontSize: 36 }}>&#10003;</div>
              <p style={{ fontWeight: 700, fontSize: 16, margin: '6px 0 0' }}>Entries submitted</p>
              <p className="hint">
                {success.company} &mdash; {success.count} entries
              </p>
              <div className="id">{success.id}</div>
              <p className="hint" style={{ marginTop: 14 }}>
                Save this reference in case you need to make changes later. Contact the
                organizers to amend an entry.
              </p>
              <button className="add-btn" style={{ marginTop: 16 }} onClick={resetForm}>
                Register more players
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'admin' && (
        <AdminPanel
          type="individual"
          csvFilename="ceyline_individual_registrations.csv"
          tableHeaders={['Company', 'Player', 'Category', 'Partner', 'Age', 'Contact', 'Submitted']}
          statCards={(records) => {
            const totalCompanies = new Set(records.map((r) => r.company)).size;
            const totalEntries = records.reduce((s, r) => s + r.players.length, 0);
            const catCount = {};
            records.forEach((r) =>
              r.players.forEach((p) => {
                if (p.category) catCount[p.category] = (catCount[p.category] || 0) + 1;
              })
            );
            const top = Object.entries(catCount).sort((a, b) => b[1] - a[1])[0];
            return (
              <>
                <div className="stat-card">
                  <div className="n">{totalCompanies}</div>
                  <div className="l">Companies</div>
                </div>
                <div className="stat-card">
                  <div className="n">{totalEntries}</div>
                  <div className="l">Total entries</div>
                </div>
                <div className="stat-card">
                  <div className="n">{top ? `${top[0]} (${top[1]})` : '-'}</div>
                  <div className="l">Most popular category</div>
                </div>
              </>
            );
          }}
          renderRows={(records) => {
            const rows = [];
            records.forEach((r) => r.players.forEach((p) => rows.push({ r, p })));
            rows.sort((a, b) => (a.r.submittedAt || '').localeCompare(b.r.submittedAt || ''));
            return rows.map(({ r, p }, i) => (
              <tr key={i}>
                <td>{r.company}</td>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>{p.partner}</td>
                <td>{p.age}</td>
                <td>
                  {r.contactName}
                  {r.contactPhone ? <div>{r.contactPhone}</div> : null}
                </td>
                <td>{r.submittedAt ? new Date(r.submittedAt).toLocaleString() : ''}</td>
              </tr>
            ));
          }}
          toCsvRows={(records) =>
            records.flatMap((r) =>
              r.players.map((p) => [
                r.company,
                p.name,
                p.category,
                p.partner,
                p.age,
                r.contactName,
                r.contactPhone,
                r.submittedAt
              ])
            )
          }
        />
      )}

      <p className="footer-link">
        <Link to="/team">Go to Team Event registration &rarr;</Link>
      </p>
    </div>
  );
}

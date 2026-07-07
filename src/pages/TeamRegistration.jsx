import { useState } from 'react';
import { Link } from 'react-router-dom';
import TournamentHeader from '../components/TournamentHeader.jsx';
import ConfigWarning from '../components/ConfigWarning.jsx';
import AdminPanel from '../components/AdminPanel.jsx';
import { submitRegistration } from '../lib/api.js';

const MIN_PLAYERS = 7;
const MAX_PLAYERS = 10;

function emptyPlayer() {
  return { name: '', nic: '' };
}

export default function TeamRegistration() {
  const [tab, setTab] = useState('register');
  const [company, setCompany] = useState('');
  const [players, setPlayers] = useState(Array.from({ length: MIN_PLAYERS }, emptyPlayer));
  const [captainName, setCaptainName] = useState('');
  const [captainPhone, setCaptainPhone] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null); // { id, company, count }

  function updatePlayer(i, field, value) {
    setPlayers((prev) => prev.map((p, idx) => (idx === i ? { ...p, [field]: value } : p)));
  }

  function addPlayer() {
    if (players.length >= MAX_PLAYERS) return;
    setPlayers((prev) => [...prev, emptyPlayer()]);
  }

  function removePlayer(i) {
    setPlayers((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleSubmit() {
    setError('');
    const filled = players.filter((p) => p.name.trim());
    if (!company.trim()) {
      setError('Please enter the company name.');
      return;
    }
    if (filled.length < MIN_PLAYERS) {
      setError(`Please enter at least ${MIN_PLAYERS} players.`);
      return;
    }

    const id = 'T-' + Date.now().toString(36).toUpperCase();
    const record = {
      type: 'team',
      id,
      company: company.trim(),
      players: filled,
      captainName: captainName.trim(),
      captainPhone: captainPhone.trim(),
      contactName: contactName.trim(),
      contactPhone: contactPhone.trim(),
      submittedAt: new Date().toISOString()
    };

    setSubmitting(true);
    try {
      await submitRegistration('team', record);
      setSuccess({ id, company: company.trim(), count: filled.length });
    } catch (e) {
      setError('Could not save your registration. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setCompany('');
    setPlayers(Array.from({ length: MIN_PLAYERS }, emptyPlayer));
    setCaptainName('');
    setCaptainPhone('');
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
          Team registration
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
                Register your company&rsquo;s team for the Team Event . A team
                needs a minimum of {MIN_PLAYERS} and maximum of {MAX_PLAYERS} players, including
                at least 2 women.
              </p>

              <label>Company name *</label>
              <input
                type="text"
                placeholder="e.g. Ceyline Shipping Agencies"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />

              <div className="section-title">Players</div>
              {players.map((p, i) => (
                <div className="player-row" key={i}>
                  <div className="num">{i + 1}</div>
                  <input
                    type="text"
                    placeholder="Full name (with familiar name)"
                    value={p.name}
                    onChange={(e) => updatePlayer(i, 'name', e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="NIC no."
                    value={p.nic}
                    onChange={(e) => updatePlayer(i, 'nic', e.target.value)}
                  />
                  <button className="rm-btn" aria-label="Remove player" onClick={() => removePlayer(i)}>
                    &times;
                  </button>
                </div>
              ))}
              {players.length < MAX_PLAYERS && (
                <button className="add-btn" onClick={addPlayer}>
                  + Add player
                </button>
              )}

              <div className="section-title">Team contacts</div>
              <div className="grid2">
                <div>
                  <label>Captain name</label>
                  <input type="text" placeholder="Full name" value={captainName} onChange={(e) => setCaptainName(e.target.value)} />
                </div>
                <div>
                  <label>Captain contact number</label>
                  <input type="tel" placeholder="07X XXX XXXX" value={captainPhone} onChange={(e) => setCaptainPhone(e.target.value)} />
                </div>
              </div>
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
                {submitting ? 'Submitting...' : 'Submit team registration'}
              </button>
            </>
          ) : (
            <div className="success">
              <div style={{ fontSize: 36 }}>&#10003;</div>
              <p style={{ fontWeight: 700, fontSize: 16, margin: '6px 0 0' }}>Team registered</p>
              <p className="hint">
                {success.company} &mdash; {success.count} players
              </p>
              <div className="id">{success.id}</div>
              <p className="hint" style={{ marginTop: 14 }}>
                Save this reference in case you need to make changes later. Contact the
                organizers to amend an entry.
              </p>
              <button className="add-btn" style={{ marginTop: 16 }} onClick={resetForm}>
                Register another team
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'admin' && (
        <AdminPanel
          type="team"
          csvFilename="ceyline_team_registrations.csv"
          tableHeaders={['Company', 'Players', 'Captain', 'Contact person', 'Submitted']}
          statCards={(records) => {
            const totalTeams = records.length;
            const totalPlayers = records.reduce((s, r) => s + r.players.length, 0);
            const avg = totalTeams ? Math.round((totalPlayers / totalTeams) * 10) / 10 : 0;
            return (
              <>
                <div className="stat-card">
                  <div className="n">{totalTeams}</div>
                  <div className="l">Teams registered</div>
                </div>
                <div className="stat-card">
                  <div className="n">{totalPlayers}</div>
                  <div className="l">Total players</div>
                </div>
                <div className="stat-card">
                  <div className="n">{avg}</div>
                  <div className="l">Avg players / team</div>
                </div>
              </>
            );
          }}
          renderRows={(records) =>
            [...records]
              .sort((a, b) => (a.submittedAt || '').localeCompare(b.submittedAt || ''))
              .map((r) => (
                <tr key={r.id}>
                  <td>{r.company}</td>
                  <td>
                    {r.players.map((p, i) => (
                      <div key={i}>
                        {p.name} {p.nic ? `(${p.nic})` : ''}
                      </div>
                    ))}
                  </td>
                  <td>
                    {r.captainName}
                    {r.captainPhone ? <div>{r.captainPhone}</div> : null}
                  </td>
                  <td>
                    {r.contactName}
                    {r.contactPhone ? <div>{r.contactPhone}</div> : null}
                  </td>
                  <td>{r.submittedAt ? new Date(r.submittedAt).toLocaleString() : ''}</td>
                </tr>
              ))
          }
          toCsvRows={(records) =>
            records.flatMap((r) =>
              r.players.map((p) => [
                r.company,
                p.name,
                p.nic,
                r.captainName,
                r.captainPhone,
                r.contactName,
                r.contactPhone,
                r.submittedAt
              ])
            )
          }
        />
      )}

      <p className="footer-link">
        <Link to="/individual">Go to Individual Event registration &rarr;</Link>
      </p>
    </div>
  );
}

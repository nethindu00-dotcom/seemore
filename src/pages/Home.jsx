import { Link } from 'react-router-dom';
import TournamentHeader from '../components/TournamentHeader.jsx';

export default function Home() {
  return (
    <div className="wrap">
      <TournamentHeader />
      <div className="card" style={{ textAlign: 'center' }}>
        <p className="hint">Choose which event you&rsquo;d like to register for:</p>
        <Link to="/team">
          <button className="submit-btn" style={{ marginTop: 12 }}>
            Team Event registration
          </button>
        </Link>
        <Link to="/individual">
          <button className="submit-btn" style={{ marginTop: 12, background: '#14532d' }}>
            Individual Event registration
          </button>
        </Link>
      </div>
    </div>
  );
}

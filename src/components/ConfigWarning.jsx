import { isConfigured } from '../lib/api.js';

export default function ConfigWarning() {
  if (isConfigured()) return null;
  return (
    <div className="setup-note">
      Organizer setup needed: set <code>VITE_WORKER_URL</code> in your <code>.env</code> file
      (locally) or in your Vercel project&rsquo;s Environment Variables (in production) before
      sharing this link.
    </div>
  );
}

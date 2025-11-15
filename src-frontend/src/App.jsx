import { useEffect, useMemo, useState } from 'react';

const formatDate = (value) => {
  if (!value) return 'TBD';
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(value));
};

export default function App() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchCampaigns = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch('/api/campaigns');
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const payload = await response.json();
        if (!cancelled) {
          setCampaigns(payload.campaigns ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Failed to load campaigns', err);
          setError(err);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchCampaigns();

    return () => {
      cancelled = true;
    };
  }, []);

  const content = useMemo(() => {
    if (loading) {
      return (
        <section className="empty-state">
          <h2>Fetching the latest campaigns</h2>
          <p>We’re securely exchanging credentials with Salesforce via Heroku AppLink. Hang tight.</p>
        </section>
      );
    }

    if (error) {
      return (
        <section className="error-state">
          <h2>We couldn’t reach Salesforce</h2>
          <p>
            The AppLink API call was rejected. Double-check your Heroku AppLink configuration and the authorized
            user’s permissions, then refresh the page.
          </p>
        </section>
      );
    }

    if (campaigns.length === 0) {
      return (
        <section className="empty-state">
          <h2>No influencer campaigns yet</h2>
          <p>Once marketing publishes a campaign in Salesforce, it will appear here automatically.</p>
        </section>
      );
    }

    return (
      <section className="campaign-grid">
        {campaigns.map((campaign) => (
          <article key={campaign.id} className="campaign-card">
            <header>
              <div className="campaign-meta">
                <span className="pill status" data-status={campaign.status}>
                  {campaign.status}
                </span>
                <span className="pill">{campaign.type}</span>
                <span>
                  {formatDate(campaign.startDate)} — {formatDate(campaign.endDate)}
                </span>
              </div>
              <h2>{campaign.name}</h2>
            </header>

            <p className="campaign-description">
              {campaign.description || 'Campaign details will be shared once your interest has been confirmed.'}
            </p>

            <div className="campaign-meta">
              <span>Opens for influencers: {formatDate(campaign.startDate)}</span>
              <span>Closes: {formatDate(campaign.endDate)}</span>
            </div>

            <div className="interest-cta">
              <button type="button">Register Interest</button>
            </div>
          </article>
        ))}
      </section>
    );
  }, [campaigns, error, loading]);

  return (
    <div className="app-shell">
      <header className="hero">
        <h1>Influencer Campaign Portal</h1>
        <p>
          A modern React interface powered by Heroku AppLink’s authorized-user mode. The site uses a single named user
          to retrieve and surface approved campaign data directly from Salesforce — no custom OAuth plumbing required.
        </p>
      </header>
      <main className="content">{content}</main>
    </div>
  );
}


import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  deleteSavedRequest,
  getSavedRequests,
  updateSavedRequest,
} from "../../api/sponsorshipRequestsAPI.js";
import "./SavedRequests.css";

const DECISIONS = [
  { value: "under_review", label: "Under review" },
  { value: "contacted", label: "Contacted" },
  { value: "approved", label: "Approved" },
  { value: "declined", label: "Declined" },
];

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function SavedRequests() {
  const [savedRequests, setSavedRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadSavedRequests() {
      try {
        setLoading(true);
        setError("");
        const data = await getSavedRequests();
        setSavedRequests(data.items ?? data);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    loadSavedRequests();
  }, []);

  async function handleDecisionChange(savedId, status) {
    try {
      setError("");
      const updated = await updateSavedRequest(savedId, status);

      setSavedRequests((current) =>
        current.map((saved) =>
          saved._id === updated._id
            ? { ...saved, status: updated.status }
            : saved
        )
      );
    } catch (updateError) {
      setError(updateError.message);
    }
  }

  async function handleRemove(savedId) {
    try {
      setError("");
      await deleteSavedRequest(savedId);
      setSavedRequests((current) =>
        current.filter((saved) => saved._id !== savedId)
      );
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <section className="saved-requests">
      <Link className="saved-requests__back" to="/sponsorships">
        ← Back to sponsorship requests
      </Link>

      <h1>My saved sponsorship requests</h1>
      <p className="saved-requests__intro">
        Track each request as under review, contacted, approved, or declined.
      </p>

      {loading && <p className="status-message">Loading…</p>}

      {error && (
        <p className="saved-requests__error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && savedRequests.length === 0 && (
        <p className="saved-requests__empty">
          You have not saved any sponsorship requests yet.{" "}
          <Link to="/sponsorships">Browse the Sponsorship Board</Link> and
          select Save request on events you want to support.
        </p>
      )}

      <ul className="saved-requests__list">
        {savedRequests.map((saved) => {
          const request = saved.request ?? saved;
          const selectId = `decision-${saved._id}`;

          return (
            <li key={saved._id} className="saved-requests__item">
              <div className="saved-requests__info">
                <h2>
                  <Link to={`/sponsorships/${request._id}`}>
                    {request.eventType} in {request.location}
                  </Link>
                </h2>
                <p>
                  {formatDate(request.eventDate)} ·{" "}
                  {formatCurrency(request.budget)} budget ·{" "}
                  {request.audienceSize} people
                </p>
              </div>

              <div className="saved-requests__controls">
                <label htmlFor={selectId}>Partnership decision</label>
                <select
                  id={selectId}
                  value={saved.status || "under_review"}
                  onChange={(event) =>
                    handleDecisionChange(saved._id, event.target.value)
                  }
                >
                  {DECISIONS.map((decision) => (
                    <option key={decision.value} value={decision.value}>
                      {decision.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="saved-requests__remove"
                  onClick={() => handleRemove(saved._id)}
                >
                  Remove
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

SavedRequests.propTypes = {};

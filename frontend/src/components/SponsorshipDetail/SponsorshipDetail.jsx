import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import PropTypes from "prop-types";
import {
  deleteSponsorshipRequest,
  getSavedRequests,
  getSponsorshipRequest,
  saveSponsorshipRequest,
  updateAmountRaised,
} from "../../api/sponsorshipRequestsAPI.js";
import "./SponsorshipDetail.css";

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

function progressPercent(request) {
  if (!request?.budget) return 0;

  return Math.min(
    100,
    Math.round((request.amountRaised / request.budget) * 100)
  );
}

export default function SponsorshipDetail({ currentUser }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [request, setRequest] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [amountRaised, setAmountRaised] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const isLoggedIn = Boolean(currentUser);

  useEffect(() => {
    async function loadRequest() {
      try {
        setLoading(true);
        setError("");

        const data = await getSponsorshipRequest(id);

        setRequest(data);
        setAmountRaised(String(data.amountRaised ?? 0));

        if (isLoggedIn) {
          const saved = await getSavedRequests({ limit: 50 }).catch(() => ({
            items: [],
          }));
          const items = saved.items ?? saved;
          setIsSaved(
            items.some((item) => String(item.requestId) === String(data._id))
          );
        }
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    loadRequest();
  }, [id, isLoggedIn]);

  if (loading) return <p className="status-message">Loading…</p>;
  if (!request) {
    return (
      <p className="status-message" role="alert">
        {error || "Sponsorship request not found."}
      </p>
    );
  }

  const currentUserId = currentUser?._id || currentUser?.id;

  const isOwner =
    Boolean(currentUserId) &&
    Boolean(request.authorId) &&
    String(currentUserId) === String(request.authorId);

  const percent = progressPercent(request);

  async function handleAmountSubmit(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const updated = await updateAmountRaised(id, Number(amountRaised));

      setRequest(updated);
      setAmountRaised(String(updated.amountRaised));
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSave() {
    try {
      setSaving(true);
      setError("");

      await saveSponsorshipRequest(id);
      setIsSaved(true);
    } catch (saveError) {
      if (/already saved/i.test(saveError.message)) {
        setIsSaved(true);
      } else {
        setError(saveError.message);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this sponsorship request?")) return;

    try {
      setSaving(true);
      setError("");

      await deleteSponsorshipRequest(id);
      navigate("/sponsorships");
    } catch (deleteError) {
      setError(deleteError.message);
      setSaving(false);
    }
  }

  return (
    <article className="sponsorship-detail">
      <Link className="sponsorship-detail__back" to="/sponsorships">
        ← Back to sponsorship requests
      </Link>

      <header className="sponsorship-detail__header">
        {request.isDemo && (
          <p className="sponsorship-detail__demo">Demo data</p>
        )}
        <h1>{request.eventType}</h1>
        <p className="sponsorship-detail__location">{request.location}</p>
      </header>

      <dl className="sponsorship-detail__facts">
        <div>
          <dt>Event date</dt>
          <dd>{formatDate(request.eventDate)}</dd>
        </div>
        <div>
          <dt>Location</dt>
          <dd>{request.location}</dd>
        </div>
        <div>
          <dt>Audience size</dt>
          <dd>{request.audienceSize} people</dd>
        </div>
        <div>
          <dt>Budget</dt>
          <dd>{formatCurrency(request.budget)}</dd>
        </div>
      </dl>

      <section className="sponsorship-detail__section">
        <h2>Sponsor benefits</h2>
        <p>{request.sponsorBenefits}</p>
      </section>

      <section className="sponsorship-detail__section">
        <h2>About this event</h2>
        <p>{request.description}</p>
      </section>

      {isOwner && (
        <div className="sponsorship-detail__owner-actions">
          <Link
            className="sponsorship-detail__edit"
            to={`/sponsorships/${request._id}/edit`}
          >
            Edit request details
          </Link>
          <button
            type="button"
            className="sponsorship-detail__delete"
            onClick={handleDelete}
            disabled={saving}
          >
            Delete request
          </button>
        </div>
      )}

      <section
        className="sponsorship-detail__section"
        aria-labelledby="funding-progress"
      >
        <h2 id="funding-progress">Funding progress</h2>
        <progress
          value={request.amountRaised}
          max={request.budget}
          aria-label="Funding progress"
        >
          {percent}%
        </progress>
        <p>
          {formatCurrency(request.amountRaised)} raised of{" "}
          {formatCurrency(request.budget)} ({percent}%)
        </p>

        {isOwner && (
          <form
            className="sponsorship-detail__amount"
            onSubmit={handleAmountSubmit}
          >
            <label htmlFor="amount-raised">Update amount raised ($)</label>
            <div className="sponsorship-detail__amount-row">
              <input
                id="amount-raised"
                type="number"
                min="0"
                max={request.budget}
                value={amountRaised}
                onChange={(event) => setAmountRaised(event.target.value)}
                required
              />
              <button type="submit" disabled={saving}>
                Update amount
              </button>
            </div>
          </form>
        )}
      </section>

      <div className="sponsorship-detail__actions">
        {isLoggedIn && (
          <button
            type="button"
            className="sponsorship-detail__save"
            onClick={handleSave}
            disabled={saving || isSaved}
          >
            {isSaved ? "Saved ✓" : "Save request"}
          </button>
        )}

        {isLoggedIn && isSaved && (
          <Link to="/saved-requests">View saved requests</Link>
        )}

        {!isLoggedIn && (
          <Link to="/login" state={{ from: location }}>
            Log in to save
          </Link>
        )}
      </div>

      {error && (
        <p className="sponsorship-detail__error" role="alert">
          {error}
        </p>
      )}
    </article>
  );
}

SponsorshipDetail.propTypes = {
  currentUser: PropTypes.shape({
    _id: PropTypes.string,
    id: PropTypes.string,
  }),
};

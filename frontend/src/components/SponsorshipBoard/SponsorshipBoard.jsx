import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PropTypes from "prop-types";
import { searchSponsorshipRequests } from "../../api/sponsorshipRequestsAPI.js";
import "./SponsorshipBoard.css";

const EVENT_TYPES = [
  "Hackathon",
  "Workshop",
  "Demo Day",
  "Conference",
  "Career Fair",
  "Product Launch",
];

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function getProgress(request) {
  if (!request.budget) return 0;

  return Math.min(
    100,
    Math.round((request.amountRaised / request.budget) * 100)
  );
}

export default function SponsorshipBoard({ pageSize = 12 }) {
  const [requests, setRequests] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);

  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [eventType, setEventType] = useState("");
  const [location, setLocation] = useState("");
  const [minBudget, setMinBudget] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [minAudienceSize, setMinAudienceSize] = useState("");
  const [maxAudienceSize, setMaxAudienceSize] = useState("");
  const [sort, setSort] = useState("date");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadRequests() {
      setLoading(true);
      setError("");

      try {
        const result = await searchSponsorshipRequests({
          q: query,
          eventType,
          location: location.trim(),
          minBudget,
          maxBudget,
          minAudienceSize,
          maxAudienceSize,
          sort,
          page,
          limit: pageSize,
        });

        if (!active) return;

        setRequests(result.items);
        setTotal(result.total);
        setPages(result.pages);
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRequests();

    return () => {
      active = false;
    };
  }, [
    query,
    eventType,
    location,
    minBudget,
    maxBudget,
    minAudienceSize,
    maxAudienceSize,
    sort,
    page,
    pageSize,
  ]);

  function handleSearch(event) {
    event.preventDefault();
    setPage(1);
    setQuery(searchInput.trim());
  }

  function handleEventTypeChange(event) {
    setPage(1);
    setEventType(event.target.value);
  }

  function handleLocationChange(event) {
    setPage(1);
    setLocation(event.target.value);
  }

  function handleMinBudgetChange(event) {
    setPage(1);
    setMinBudget(event.target.value);
  }

  function handleMaxBudgetChange(event) {
    setPage(1);
    setMaxBudget(event.target.value);
  }

  function handleMinAudienceChange(event) {
    setPage(1);
    setMinAudienceSize(event.target.value);
  }

  function handleMaxAudienceChange(event) {
    setPage(1);
    setMaxAudienceSize(event.target.value);
  }

  function handleSortChange(event) {
    setPage(1);
    setSort(event.target.value);
  }

  return (
    <section className="sponsorship-board">
      <div className="sponsorship-board__header">
        <div>
          <h1>Sponsorship requests</h1>
          <p className="sponsorship-board__intro">
            Events and projects from student organizations, nonprofits, and
            community groups that need sponsors.
          </p>
        </div>

        <div className="sponsorship-board__actions">
          <Link className="sponsorship-board__button" to="/sponsorships/new">
            Create request
          </Link>

          <Link
            className="sponsorship-board__button sponsorship-board__button--secondary"
            to="/saved-requests"
          >
            View saved requests
          </Link>
        </div>
      </div>

      <form
        className="sponsorship-board__filters"
        role="search"
        aria-label="Filter sponsorship requests"
        onSubmit={handleSearch}
      >
        <div className="sponsorship-board__field sponsorship-board__field--search">
          <label htmlFor="sponsorship-search">Search</label>
          <div className="sponsorship-board__search-row">
            <input
              id="sponsorship-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search events, locations, or benefits"
            />
            <button type="submit">Search</button>
          </div>
        </div>

        <label className="sponsorship-board__field">
          Event type
          <select value={eventType} onChange={handleEventTypeChange}>
            <option value="">All event types</option>
            {EVENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>

        <label className="sponsorship-board__field">
          Location
          <input
            type="text"
            value={location}
            onChange={handleLocationChange}
            placeholder="Boston, Remote, etc."
          />
        </label>

        <label className="sponsorship-board__field">
          Min budget ($)
          <input
            type="number"
            min="0"
            step="100"
            value={minBudget}
            onChange={handleMinBudgetChange}
          />
        </label>

        <label className="sponsorship-board__field">
          Max budget ($)
          <input
            type="number"
            min="0"
            step="100"
            value={maxBudget}
            onChange={handleMaxBudgetChange}
          />
        </label>

        <label className="sponsorship-board__field">
          Min audience
          <input
            type="number"
            min="0"
            step="10"
            value={minAudienceSize}
            onChange={handleMinAudienceChange}
          />
        </label>

        <label className="sponsorship-board__field">
          Max audience
          <input
            type="number"
            min="0"
            step="10"
            value={maxAudienceSize}
            onChange={handleMaxAudienceChange}
          />
        </label>

        <label className="sponsorship-board__field">
          Sort by
          <select value={sort} onChange={handleSortChange}>
            <option value="date">Upcoming date</option>
            <option value="newest">Recently added</option>
            <option value="budget">Largest budget</option>
            <option value="audience">Largest audience</option>
          </select>
        </label>
      </form>

      <p className="sponsorship-board__count" aria-live="polite">
        {loading
          ? "Loading…"
          : `${total.toLocaleString()} ${total === 1 ? "request" : "requests"} found`}
      </p>

      {error && (
        <p className="sponsorship-board__error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && requests.length === 0 && (
        <p className="sponsorship-board__empty">
          No sponsorship requests match these filters. Try clearing some of
          them.
        </p>
      )}

      <ul className="sponsorship-board__list">
        {requests.map((request) => {
          const progress = getProgress(request);

          return (
            <li key={request._id}>
              <article className="sponsorship-card">
                <p className="sponsorship-card__type">{request.eventType}</p>

                <h2 className="sponsorship-card__title">
                  <Link to={`/sponsorships/${request._id}`}>
                    {request.location}
                  </Link>
                </h2>

                <p className="sponsorship-card__description">
                  {request.description}
                </p>

                <dl className="sponsorship-card__details">
                  <div>
                    <dt>Event date</dt>
                    <dd>{formatDate(request.eventDate)}</dd>
                  </div>

                  <div>
                    <dt>Budget</dt>
                    <dd>{formatCurrency(request.budget)}</dd>
                  </div>

                  <div>
                    <dt>Audience</dt>
                    <dd>{request.audienceSize} people</dd>
                  </div>
                </dl>

                {request.sponsorBenefits && (
                  <p className="sponsorship-card__benefits">
                    <strong>Sponsor benefits:</strong> {request.sponsorBenefits}
                  </p>
                )}

                <div className="sponsorship-card__progress">
                  <p className="sponsorship-card__progress-label">
                    <span>Funding progress</span>
                    <strong>{progress}%</strong>
                  </p>

                  <progress
                    value={progress}
                    max="100"
                    aria-label={`Funding progress for ${request.eventType} in ${request.location}`}
                  >
                    {progress}%
                  </progress>

                  <p>
                    {formatCurrency(request.amountRaised)} raised of{" "}
                    {formatCurrency(request.budget)}
                  </p>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      {!loading && pages > 1 && (
        <nav
          className="sponsorship-board__pagination"
          aria-label="Sponsorship pages"
        >
          <button
            type="button"
            onClick={() => setPage((currentPage) => currentPage - 1)}
            disabled={page === 1}
          >
            Previous
          </button>

          <p>
            Page {page} of {pages}
          </p>

          <button
            type="button"
            onClick={() => setPage((currentPage) => currentPage + 1)}
            disabled={page === pages}
          >
            Next
          </button>
        </nav>
      )}
    </section>
  );
}

SponsorshipBoard.propTypes = {
  pageSize: PropTypes.number,
};

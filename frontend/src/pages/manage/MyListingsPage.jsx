import { useEffect, useState } from 'react';
import {
  getProviderListings,
  updateListingStatus,
  archiveListing,
} from '../../api/listingsApi.js';
import AvailabilityManager from './AvailabilityManager.jsx';
import './MyListingsPage.css';

function MyListingsPage({ currentUser }) {
  if (!currentUser) {
    return <p>Please select a user first.</p>;
  }

  if (!currentUser.roles.includes('provider')) {
    return <p>Only businesses can manage listings.</p>;
  }

  return (
    <ProviderListings
      key={currentUser.id}
      providerId={currentUser.id}
    />
  );
}

function ProviderListings({ providerId }) {
  const [listings, setListings] = useState([]);
  const [status, setStatus] = useState('active');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
const [processingId, setProcessingId] = useState(null);
const [refreshKey, setRefreshKey] = useState(0);
const [expandedId, setExpandedId] = useState(null);
  useEffect(() => {
    let ignore = false;

    async function loadListings() {
      setLoading(true);
      setError('');

      try {
        const result = await getProviderListings(
          providerId,
          status,
          page
        );

        if (!ignore) {
          setListings(result.data);
          setPagination(result.pagination);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadListings();

    return () => {
      ignore = true;
    };
    }, [providerId, status, page, refreshKey]);
    function handleStatusChange(newStatus) {
  setStatus(newStatus);
  setPage(1);
  setActionError('');
}

async function handleToggleStatus(listing) {
  if (processingId) return;

  const newStatus =
    listing.status === 'active' ? 'inactive' : 'active';

  setProcessingId(listing.id);
  setActionError('');

  try {
    await updateListingStatus(
      listing.id,
      newStatus,
      providerId
    );

    setLoading(true);
    setPage(1);
    setRefreshKey((previous) => previous + 1);
  } catch (err) {
    setActionError(err.message);
  } finally {
    setProcessingId(null);
  }
}

async function handleArchive(listing) {
  if (processingId) return;

  const confirmed = window.confirm(
    `Are you sure you want to archive "${listing.title}"? This action cannot be undone.`
  );

  if (!confirmed) return;

  setProcessingId(listing.id);
  setActionError('');

  try {
    await archiveListing(listing.id, providerId);

    setLoading(true);
    setPage(1);
    setRefreshKey((previous) => previous + 1);
  } catch (err) {
    setActionError(err.message);
  } finally {
    setProcessingId(null);
  }
}

  return (
    <section className="my-listings">
      <div className="my-listings-header">
        <div>
          <h1>My Listings</h1>
          <p>Manage your food packages and availability.</p>
        </div>

        <a href="/manage/new" className="create-listing-btn">
          + Create Listing
        </a>
      </div>

      <div className="listing-filters">
        {['active', 'inactive', 'archived'].map((item) => (
          <button
            key={item}
            type="button"
            className={status === item ? 'selected' : ''}
            aria-pressed={status === item}
            onClick={() => handleStatusChange(item)}
          >
            {item.charAt(0).toUpperCase() + item.slice(1)}
          </button>
        ))}
      </div>
      {actionError && (
  <p className="listings-error" role="alert">
    {actionError}
  </p>
)}
      {loading && (
        <p role="status">Loading listings...</p>
      )}

      {!loading && error && (
        <p className="listings-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && listings.length === 0 && (
        <div className="listings-empty">
          <h2>No {status} listings</h2>
          <p>You have no listings in this category.</p>
        </div>
      )}

      {!loading && !error && listings.length > 0 && (
        <div className="listings-grid">
          {listings.map((listing) => (
            <article className="manage-card" key={listing.id}>
              <div className="manage-card-header">
                <h2>{listing.title}</h2>

                <span className={`listing-status ${listing.status}`}>
                  {listing.status}
                </span>
              </div>

              <p className="listing-description">
                {listing.description}
              </p>

              <div className="listing-prices">
                <span className="original-price">
                  {(listing.attributes.originalPrice / 100).toFixed(2)} AZN
                </span>

                <strong className="discounted-price">
                  {(listing.price / 100).toFixed(2)} AZN
                </strong>
              </div>

              <p>
                <strong>Total quantity:</strong> {listing.quantity}
              </p>

              <p>
                <strong>Remaining:</strong> {listing.availableQuantity}
              </p>

              <p>
                <strong>Pickup:</strong>{' '}
                {listing.attributes.pickupLocation}
              </p>

              {listing.expired && (
                <p className="listing-warning">Expired</p>
              )}

              {!listing.expired &&
                listing.availableQuantity === 0 && (
                  <p className="listing-warning">
                    No available packages
                  </p>
                )}
{listing.status !== 'archived' && (
  <div className="availability-section">
    <button
      type="button"
      className="manage-availability-btn"
      aria-expanded={expandedId === listing.id}
      onClick={() =>
        setExpandedId(
          expandedId === listing.id ? null : listing.id
        )
      }
    >
      {expandedId === listing.id
        ? 'Hide Availability'
        : 'Manage Availability'}
    </button>

    {expandedId === listing.id && (
      <AvailabilityManager
        listing={listing}
        userId={providerId}
        onUpdate={() =>
          setRefreshKey((previous) => previous + 1)
        }
      />
    )}
  </div>
)}
{listing.status !== 'archived' && (
  <div className="manage-card-actions">
    <a href={`/manage/${listing.id}/edit`}>
      Edit Listing
    </a>

    <button
      type="button"
      className="toggle-status-btn"
      disabled={processingId !== null}
      onClick={() => handleToggleStatus(listing)}
    >
      {processingId === listing.id
        ? 'Processing...'
        : listing.status === 'active'
          ? 'Deactivate'
          : 'Activate'}
    </button>

    <button
      type="button"
      className="archive-listing-btn"
      disabled={processingId !== null}
      onClick={() => handleArchive(listing)}
    >
      Archive
    </button>
  </div>
)}
            </article>
          ))}
        </div>
      )}

      {!loading && !error && pagination?.totalPages > 1 && (
        <div className="listings-pagination">
          <button
            type="button"
            disabled={!pagination.hasPreviousPage}
            onClick={() => setPage((previous) => previous - 1)}
          >
            Previous
          </button>

          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <button
            type="button"
            disabled={!pagination.hasNextPage}
            onClick={() => setPage((previous) => previous + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}

export default MyListingsPage;
import { useEffect, useState } from 'react';
import {
  getAvailability,
  createAvailability,
  updateAvailability,
  deleteAvailability,
} from '../../api/listingsApi.js';
import './AvailabilityManager.css';

function toBakuInput(value) {
  const date = new Date(value);

  return new Date(date.getTime() + 4 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 16);
}

function formatDate(value) {
  return new Date(value).toLocaleString('en-GB', {
    timeZone: 'Asia/Baku',
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function AvailabilityManager({ listing, userId, onUpdate }) {
  const [availability, setAvailability] = useState(null);
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadAvailability() {
      setLoading(true);
      setLoadError('');
      setError('');
      setSuccess('');
      setEditing(false);

      try {
        const result = await getAvailability(listing.id);

        if (ignore) return;

        const window = result.data[0] || null;

        setAvailability(window);
        setStartAt(window ? toBakuInput(window.startAt) : '');
        setEndAt(window ? toBakuInput(window.endAt) : '');
      } catch (err) {
        if (!ignore) {
          setLoadError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadAvailability();

    return () => {
      ignore = true;
    };
  }, [listing.id]);

  function validateAvailability() {
    if (!startAt || !endAt) {
      return 'Both pickup times are required.';
    }

    const start = new Date(`${startAt}+04:00`);
    const end = new Date(`${endAt}+04:00`);

    if (
      !Number.isFinite(start.getTime()) ||
      !Number.isFinite(end.getTime())
    ) {
      return 'Please enter valid pickup times.';
    }

    if (end <= start) {
      return 'End time must be after start time.';
    }

    if (end <= new Date()) {
      return 'Pickup window must end in the future.';
    }

    if (listing.quantity < 1) {
      return 'Listing quantity must be at least one.';
    }

    return '';
  }

  function handleEdit() {
    setStartAt(toBakuInput(availability.startAt));
    setEndAt(toBakuInput(availability.endAt));
    setEditing(true);
    setError('');
    setSuccess('');
  }

  function handleCancel() {
    setEditing(false);
    setError('');
    setSuccess('');

    if (availability) {
      setStartAt(toBakuInput(availability.startAt));
      setEndAt(toBakuInput(availability.endAt));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    setError('');
    setSuccess('');

    const validationError = validateAvailability();

    if (validationError) {
      setError(validationError);
      return;
    }

    const availabilityData = {
      startAt: new Date(`${startAt}+04:00`).toISOString(),
      endAt: new Date(`${endAt}+04:00`).toISOString(),
      capacity: listing.quantity,
      status: availability?.status || 'active',
    };

    setSaving(true);

    try {
      let result;

      if (availability) {
        result = await updateAvailability(
          availability.id,
          availabilityData,
          userId
        );

        setSuccess('Pickup window updated successfully.');
      } else {
        result = await createAvailability(
          listing.id,
          availabilityData,
          userId
        );

        setSuccess('Pickup window created successfully.');
      }

      setAvailability(result.data);
      setEditing(false);
      onUpdate?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleAvailability() {
    if (saving || !availability) return;

    const isActive = availability.status === 'active';

    if (
      isActive &&
      !window.confirm('Deactivate this pickup window?')
    ) {
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      let result;

      if (isActive) {
        result = await deleteAvailability(
          availability.id,
          userId
        );

        setSuccess('Pickup window deactivated.');
      } else {
        result = await updateAvailability(
          availability.id,
          { status: 'active' },
          userId
        );

        setSuccess('Pickup window activated.');
      }

      setAvailability(result.data);
      onUpdate?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (listing.providerId !== userId) {
    return <p role="alert">Access denied.</p>;
  }

  if (listing.status === 'archived') {
    return <p>Archived listings cannot be modified.</p>;
  }

  if (loading) {
    return <p role="status">Loading pickup window...</p>;
  }

  if (loadError) {
    return <p role="alert">{loadError}</p>;
  }

  return (
    <div className="availability-manager">
      <h3>Pickup Window</h3>

      {error && (
        <p className="availability-error" role="alert">
          {error}
        </p>
      )}

      {success && (
        <p className="availability-success" role="status">
          {success}
        </p>
      )}

      {availability && !editing && (
        <div className="availability-details">
          <p>
            <strong>Start:</strong>{' '}
            {formatDate(availability.startAt)}
          </p>

          <p>
            <strong>End:</strong>{' '}
            {formatDate(availability.endAt)}
          </p>

          <p>
            <strong>Capacity:</strong>{' '}
            {availability.capacity}
          </p>

          <p>
            <strong>Remaining:</strong>{' '}
            {availability.availableQuantity}
          </p>

          <p>
            <strong>Status:</strong>{' '}
            {availability.expired
              ? 'Expired'
              : availability.status}
          </p>

          <small>All times are in Baku time.</small>

          {availability.expired ? (
            <p className="availability-warning">
              This batch has expired. Create a new listing
              for a new batch.
            </p>
          ) : (
            <div className="availability-actions">
              <button
                type="button"
                onClick={handleEdit}
                disabled={saving}
              >
                Edit Window
              </button>

              <button
                type="button"
                onClick={handleToggleAvailability}
                disabled={saving}
              >
                {availability.status === 'active'
                  ? 'Deactivate Window'
                  : 'Activate Window'}
              </button>
            </div>
          )}
        </div>
      )}

      {(!availability || editing) && (
        <form
          className="availability-form"
          onSubmit={handleSubmit}
          noValidate
        >
          {!availability && (
            <p className="availability-warning">
              No pickup window has been created yet.
            </p>
          )}

          <label>
            Pickup Start (Baku time)

            <input
              type="datetime-local"
              value={startAt}
              onChange={(event) =>
                setStartAt(event.target.value)
              }
              required
            />
          </label>

          <label>
            Pickup End (Baku time)

            <input
              type="datetime-local"
              value={endAt}
              onChange={(event) =>
                setEndAt(event.target.value)
              }
              required
            />
          </label>

          <p>
            <strong>Package capacity:</strong>{' '}
            {listing.quantity}
          </p>

          <div className="availability-actions">
            <button type="submit" disabled={saving}>
              {saving
                ? 'Saving...'
                : availability
                  ? 'Save Changes'
                  : 'Create Pickup Window'}
            </button>

            {editing && (
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}

export default AvailabilityManager;
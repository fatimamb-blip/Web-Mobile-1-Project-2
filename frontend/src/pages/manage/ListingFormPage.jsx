import { useEffect, useState } from 'react';
import {
  getCategories,
  getListingById,
  createListing,
  updateListing,
} from '../../api/listingsApi.js';
import './ListingFormPage.css';

const initialForm = {
  title: '',
  description: '',
  categoryId: '',
  originalPrice: '',
  price: '',
  quantity: '',
  dietaryTags: '',
  allergens: '',
  pickupLocation: '',
};

function ListingFormPage({ currentUser, listingId, onSuccess }) {
  const isEditing = Boolean(listingId);

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadForm() {
      setLoading(true);
      setLoadError('');
      setError('');
      setSuccess('');
      setErrors({});
      setForm(initialForm);

      try {
        if (!currentUser?.roles.includes('provider')) {
          throw new Error('Only businesses can manage listings.');
        }

        const categoryResult = await getCategories();

        if (ignore) return;

        setCategories(categoryResult.data);

        if (listingId) {
          const result = await getListingById(listingId);

          if (ignore) return;

          const listing = result.data;

          if (listing.providerId !== currentUser.id) {
            throw new Error(
              'You cannot edit another business listing.'
            );
          }

          if (listing.status === 'archived') {
            throw new Error(
              'Archived listings cannot be edited.'
            );
          }

          setForm({
            title: listing.title,
            description: listing.description,
            categoryId: listing.categoryId,
            originalPrice: (
              listing.attributes.originalPrice / 100
            ).toFixed(2),
            price: (listing.price / 100).toFixed(2),
            quantity: String(listing.quantity),
            dietaryTags: listing.attributes.dietaryTags.join(', '),
            allergens: listing.attributes.allergens.join(', '),
            pickupLocation: listing.attributes.pickupLocation,
          });
        }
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

    loadForm();

    return () => {
      ignore = true;
    };
  }, [currentUser, listingId]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: '',
    }));

    setError('');
    setSuccess('');
  }

  function validateForm() {
    const validationErrors = {};

    if (form.title.trim().length < 3) {
      validationErrors.title =
        'Title must contain at least 3 characters.';
    } else if (form.title.trim().length > 120) {
      validationErrors.title =
        'Title cannot exceed 120 characters.';
    }

    if (!form.description.trim()) {
      validationErrors.description =
        'Description is required.';
    }

    if (!form.categoryId) {
      validationErrors.categoryId =
        'Please select a category.';
    }

    const moneyPattern = /^\d+(\.\d{1,2})?$/;

    if (
      !moneyPattern.test(form.originalPrice) ||
      Number(form.originalPrice) <= 0
    ) {
      validationErrors.originalPrice =
        'Enter a valid original price greater than zero.';
    }

    if (!moneyPattern.test(form.price)) {
      validationErrors.price =
        'Enter a valid discounted price.';
    } else if (
      Number(form.price) >= Number(form.originalPrice)
    ) {
      validationErrors.price =
        'Discounted price must be lower than original price.';
    }

    if (
      !Number.isInteger(Number(form.quantity)) ||
      Number(form.quantity) < 1
    ) {
      validationErrors.quantity =
        'Quantity must be a positive whole number.';
    }

    if (!form.pickupLocation.trim()) {
      validationErrors.pickupLocation =
        'Pickup location is required.';
    }

    return validationErrors;
  }

  function parseTags(value) {
    return [
      ...new Set(
        value
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      ),
    ];
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting || loading || loadError) return;

    setError('');
    setSuccess('');

    const validationErrors = validateForm();

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const listingData = {
      title: form.title.trim(),
      description: form.description.trim(),
      categoryId: form.categoryId,
      price: Math.round(Number(form.price) * 100),
      quantity: Number(form.quantity),
      attributes: {
        originalPrice: Math.round(
          Number(form.originalPrice) * 100
        ),
        dietaryTags: parseTags(form.dietaryTags),
        allergens: parseTags(form.allergens),
        pickupLocation: form.pickupLocation.trim(),
      },
    };

    setSubmitting(true);

    try {
      let result;

      if (isEditing) {
        result = await updateListing(
          listingId,
          listingData,
          currentUser.id
        );

        setSuccess('Listing updated successfully.');
      } else {
        result = await createListing(
          listingData,
          currentUser.id
        );

        setSuccess('Listing created successfully.');
        setForm(initialForm);
      }

      if (onSuccess) {
        onSuccess(result.data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p role="status">Loading form...</p>;
  }

  if (loadError) {
    return <p role="alert">{loadError}</p>;
  }

return (
  <section className="listing-form-page">
    <div className="listing-form-header">
      <h1>
        {isEditing ? 'Edit Listing' : 'Create Listing'}
      </h1>

      <p>
        {isEditing
          ? 'Update your food package information.'
          : 'Add a new discounted food package.'}
      </p>
    </div>

    <form
      className="listing-form"
      onSubmit={handleSubmit}
      noValidate
    >
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="form-success" role="status">
          {success}
        </div>
      )}

      <h2>Basic Information</h2>

      <div className="form-group">
        <label htmlFor="title">Listing Title *</label>

        <input
          id="title"
          name="title"
          type="text"
          placeholder="e.g. Fresh bakery surprise box"
          value={form.title}
          onChange={handleChange}
          maxLength={120}
          required
        />

        {errors.title && (
          <span className="field-error">{errors.title}</span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="description">Description *</label>

        <textarea
          id="description"
          name="description"
          placeholder="Describe your food package..."
          value={form.description}
          onChange={handleChange}
          rows={4}
          required
        />

        {errors.description && (
          <span className="field-error">
            {errors.description}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="categoryId">Category *</label>

        <select
          id="categoryId"
          name="categoryId"
          value={form.categoryId}
          onChange={handleChange}
          required
        >
          <option value="">Select a category</option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        {errors.categoryId && (
          <span className="field-error">
            {errors.categoryId}
          </span>
        )}
      </div>

      <h2>Pricing and Quantity</h2>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="originalPrice">
            Original Price (AZN) *
          </label>

          <input
            id="originalPrice"
            name="originalPrice"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="15.00"
            value={form.originalPrice}
            onChange={handleChange}
            required
          />

          {errors.originalPrice && (
            <span className="field-error">
              {errors.originalPrice}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="price">
            Discounted Price (AZN) *
          </label>

          <input
            id="price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            placeholder="5.00"
            value={form.price}
            onChange={handleChange}
            required
          />

          {errors.price && (
            <span className="field-error">
              {errors.price}
            </span>
          )}
        </div>
      </div>

      {form.originalPrice &&
        form.price !== '' &&
        Number(form.originalPrice) > Number(form.price) &&
        Number(form.price) >= 0 && (
          <div className="discount-preview">
            <strong>
              {(
                ((Number(form.originalPrice) -
                  Number(form.price)) /
                  Number(form.originalPrice)) *
                100
              ).toFixed(1)}
              % discount
            </strong>

            <span>
              Customers save{' '}
              {(
                Number(form.originalPrice) -
                Number(form.price)
              ).toFixed(2)}{' '}
              AZN per package.
            </span>
          </div>
        )}

      <div className="form-group">
        <label htmlFor="quantity">
          Number of Packages *
        </label>

        <input
          id="quantity"
          name="quantity"
          type="number"
          min="1"
          step="1"
          placeholder="10"
          value={form.quantity}
          onChange={handleChange}
          required
        />

        {errors.quantity && (
          <span className="field-error">
            {errors.quantity}
          </span>
        )}
      </div>

      <h2>Food Information</h2>

      <div className="form-group">
        <label htmlFor="dietaryTags">Dietary Tags</label>

        <input
          id="dietaryTags"
          name="dietaryTags"
          type="text"
          placeholder="Vegetarian, Vegan, Halal"
          value={form.dietaryTags}
          onChange={handleChange}
        />

        <small>Separate multiple tags using commas.</small>
      </div>

      <div className="form-group">
        <label htmlFor="allergens">Allergens</label>

        <input
          id="allergens"
          name="allergens"
          type="text"
          placeholder="Milk, Eggs, Gluten"
          value={form.allergens}
          onChange={handleChange}
        />

        <small>Separate multiple allergens using commas.</small>
      </div>

      <h2>Pickup Information</h2>

      <div className="form-group">
        <label htmlFor="pickupLocation">
          Pickup Location *
        </label>

        <input
          id="pickupLocation"
          name="pickupLocation"
          type="text"
          placeholder="e.g. ADA University, Main Entrance"
          value={form.pickupLocation}
          onChange={handleChange}
          required
        />

        {errors.pickupLocation && (
          <span className="field-error">
            {errors.pickupLocation}
          </span>
        )}
      </div>

      <div className="listing-form-actions">
        <a href="/manage" className="cancel-form-btn">
          Cancel
        </a>

        <button
          type="submit"
          className="submit-listing-btn"
          disabled={submitting}
        >
          {submitting
            ? 'Saving...'
            : isEditing
              ? 'Save Changes'
              : 'Create Listing'}
        </button>
      </div>
    </form>
  </section>
);}

export default ListingFormPage;
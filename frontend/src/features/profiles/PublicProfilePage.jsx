import { Link, useParams } from "react-router-dom";
import { profileFieldsFor } from "../../shared/scenario.js";
import { ErrorMessage, Loading } from "../../shared/Status.jsx";
import { useApi } from "../../shared/useApi.js";
import { useUser } from "../../shared/UserContext.jsx";
import ListingCard from "../discovery/ListingCard.jsx";

export default function PublicProfilePage() {
  const { id } = useParams();
  const { user, scenario } = useUser();
  const { data: profile, loading, error, reload } = useApi("/users/" + encodeURIComponent(id));

  if (loading) return <Loading />;
  if (error?.status === 404) return <p>This user does not exist. <Link to="/">Go to Discover</Link></p>;
  if (error) return <ErrorMessage message={error.message} onRetry={reload} />;

  const details = profileFieldsFor(scenario, profile).filter((field) => profile.attributes[field.name]);

  return (
    <>
      <h1>{profile.name}</h1>
      <p>
        {profile.roles.join(", ")}
        {profile.location && " · " + profile.location}
        {user?.id === profile.id && <> · <Link to="/profile">Edit my profile</Link></>}
      </p>
      {profile.bio && <p>{profile.bio}</p>}
      {details.length > 0 && (
        <dl>
          {details.map((field) => (
            <div key={field.name}>
              <dt>{field.label}</dt>
              <dd>{profile.attributes[field.name]}</dd>
            </div>
          ))}
        </dl>
      )}
      {profile.roles.includes("provider") && <ProviderListings providerId={profile.id} />}
    </>
  );
}

function ProviderListings({ providerId }) {
  const path = "/listings?limit=100&providerId=" + encodeURIComponent(providerId);
  const { data: listings, loading, error, reload } = useApi(path);

  return (
    <section>
      <h2>Active listings</h2>
      {loading && <Loading />}
      {error && <ErrorMessage message={error.message} onRetry={reload} />}
      {listings?.length === 0 && <p>No active listings.</p>}
      <div className="cards">
        {listings?.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
      </div>
    </section>
  );
}
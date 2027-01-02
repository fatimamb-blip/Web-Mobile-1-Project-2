import { Link } from "react-router-dom";
import { imageUrl } from "../../shared/api.js";
import { formatPrice } from "../../shared/money.js";
import { SCENARIOS } from "../../shared/scenario.js";
import { useUser } from "../../shared/UserContext.jsx";

export default function ListingCard({ listing, category }) {
  const { users, user, scenario } = useUser();
  const provider = users.find((u) => u.id === listing.providerId);
  const { originalPrice, dietaryTags } = listing.attributes;
  const discount = originalPrice ? ((originalPrice - listing.price) / originalPrice) * 100 : null;

  return (
    <article className="card">
      {listing.images[0] && <img src={imageUrl(listing.images[0])} alt="" />}
      <h3><Link to={"/listings/" + listing.id}>{listing.title}</Link></h3>
      <p>
        <strong>{formatPrice(listing.price)}</strong>
        {listing.price > 0 && " " + SCENARIOS[scenario].priceUnit}
        {originalPrice && <> <s>{formatPrice(originalPrice)}</s> −{discount.toFixed(1)}%</>}
      </p>
      <p>{[category, ...dietaryTags].filter(Boolean).join(" · ")}</p>
      <p className={listing.requestable ? "available" : "unavailable"}>
        {listing.requestable ? `Available: ${listing.availableQuantity}` : "Not available"}
      </p>
      <p>
        By <Link to={"/users/" + listing.providerId}>{provider?.name ?? "unknown"}</Link>
        {user?.id === listing.providerId && " (you)"}
      </p>
    </article>
  );
}
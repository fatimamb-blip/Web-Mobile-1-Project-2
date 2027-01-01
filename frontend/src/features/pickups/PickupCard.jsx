import { Link } from "react-router-dom";
import { formatPrice } from "../../shared/money.js";
import { formatWindow } from "./pickupWindow.js";

const STATUS_LABELS = {
  confirmed: "Confirmed",
  in_progress: "Ready for pickup",
};

const WINDOW_LABELS = {
  upcoming: "Not open yet",
  open: "Open now",
  ended: "Pickup window ended",
};

export default function PickupCard({ pickup, windowState, providerName, children }) {
  const { title, startAt, endAt, pickupLocation } = pickup.listingSnapshot;

  return (
    <article className="card">
      <h3><Link to={"/transactions/" + pickup.id}>{title}</Link></h3>
      <p><strong>{STATUS_LABELS[pickup.status]}</strong></p>
      <dl>
        <div>
          <dt>Pickup window</dt>
          <dd>{formatWindow(startAt, endAt)}</dd>
        </div>
        <div>
          <dt>Where</dt>
          <dd>{pickupLocation}</dd>
        </div>
        <div>
          <dt>Business</dt>
          <dd><Link to={"/users/" + pickup.providerId}>{providerName}</Link></dd>
        </div>
        <div>
          <dt>Packages</dt>
          <dd>{pickup.quantity}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>{formatPrice(pickup.totalPrice)}</dd>
        </div>
      </dl>
      <p className={windowState === "ended" ? "unavailable" : "available"}>{WINDOW_LABELS[windowState]}</p>
      {children}
    </article>
  );
}
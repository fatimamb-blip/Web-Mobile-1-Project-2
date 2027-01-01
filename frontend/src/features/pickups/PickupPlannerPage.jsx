import { Link } from "react-router-dom";
import { ErrorMessage, Loading } from "../../shared/Status.jsx";
import { useUser } from "../../shared/UserContext.jsx";
import PickupCard from "./PickupCard.jsx";
import { getWindowState, sortByWindow } from "./pickupWindow.js";
import { usePickups } from "./usePickups.js";

export default function PickupPlannerPage() {
  const { user, users } = useUser();
  const { pickups, loading, error, reload } = usePickups(user?.id);

  if (!user) return <p>Choose an account at the top of the page to see your pickups.</p>;

  const now = Date.now();
  const items = sortByWindow(pickups).map((pickup) => ({
    pickup,
    windowState: getWindowState(pickup.listingSnapshot.startAt, pickup.listingSnapshot.endAt, now),
    providerName: users.find((u) => u.id === pickup.providerId)?.name ?? "Unknown business",
  }));
  const current = items.filter((item) => item.windowState !== "ended");
  const ended = items.filter((item) => item.windowState === "ended");

  return (
    <>
      <h1>Pickup planner</h1>
      <p>Your confirmed and ready-for-pickup reservations. Times are in Baku time.</p>
      <button onClick={reload} disabled={loading}>Refresh</button>

      {loading && <Loading />}
      {error && <ErrorMessage message={error.message} onRetry={reload} />}

      {!loading && !error && (
        <>
          <section>
            <h2>To collect ({current.length})</h2>
            {current.length === 0 && (
              <p>You have nothing to collect. <Link to="/">Find food to reserve</Link></p>
            )}
            <div className="cards">
              {current.map((item) => <PickupCard key={item.pickup.id} {...item} />)}
            </div>
          </section>

          {ended.length > 0 && (
            <section>
              <h2>Missed pickup windows ({ended.length})</h2>
              <p>These windows have ended. Contact the business about the reservation.</p>
              <div className="cards">
                {ended.map((item) => <PickupCard key={item.pickup.id} {...item} />)}
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}
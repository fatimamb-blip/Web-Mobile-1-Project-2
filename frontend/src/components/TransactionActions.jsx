
import { useEffect, useState } from "react";
import { getTransactionActions } from "../utils/transactionRules";

const actionLabels = {
  confirmed: "Confirm",
  rejected: "Reject",
  withdrawn: "Withdraw",
  in_progress: "Mark as ready",
  completed: "Mark as collected",
  cancelled: "Cancel"
};

export default function TransactionActions({
  status,
  role,
  pickupEnd,
  pickupStart,
  onAction,
  busy = false
}) {
  const [reason, setReason] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const actions = getTransactionActions(
    status,
    role,
    pickupEnd,
    pickupStart,
    now
  );

  const requiresReason =
    status === "in_progress" &&
    actions.includes("cancelled");

  return (
    <div>
      <h3>Available Actions</h3>

      {actions.length === 0 && (
        <p>No available actions.</p>
      )}

      {requiresReason && (
        <label>
          Cancellation reason:
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter cancellation reason"
            disabled={busy}
          />
        </label>
      )}

      {actions.map((action) => (
        <button
          key={action}
          disabled={
            busy ||
            (action === "cancelled" &&
              requiresReason &&
              !reason.trim())
          }
          onClick={() =>
            onAction(
              action,
              action === "cancelled" ? reason.trim() : ""
            )
          }
        >
          {actionLabels[action]}
        </button>
      ))}
    </div>
  );
}

import { Link } from "react-router-dom";

export default function TransactionCard({
  transaction,
  userId
}) {
  return (
    <article>
      <h3>{transaction.listingSnapshot.title}</h3>

      <p>Status: {transaction.status}</p>
      <p>Quantity: {transaction.quantity}</p>

      <p>
        Total: {(transaction.totalPrice / 100).toFixed(2)} AZN
      </p>

      <p>
        Pickup: {transaction.listingSnapshot.pickupLocation}
      </p>

      <Link to={`/transactions/${transaction.id}?user=${userId}`}>
        View details
      </Link>

      <hr />
    </article>
  );
}
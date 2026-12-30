import { useParams, Link } from "react-router-dom";

export default function TransactionDetails() {
  const { id } = useParams();

  return (
    <div>
      <h2>Transaction Details</h2>
      <p>Transaction ID: {id}</p>
      <Link to="/transactions">
        Back to Transactions
      </Link>
    </div>
  );
}
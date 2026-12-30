import { Link } from "react-router-dom";

export default function TransactionsPage() {
  return (
    <div>
      <h2>Transactions</h2>
      <Link to="/transactions/1">
        View test transaction
      </Link>
    </div>
  );
}
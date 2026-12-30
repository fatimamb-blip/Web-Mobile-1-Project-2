import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import Layout from "./components/Layout";
import TransactionsPage from "./pages/TransactionsPage";
import TransactionDetails from "./pages/TransactionDetails";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<h2>Home</h2>} />
          <Route path="favourites" element={<h2>Favourites</h2>} />
          <Route path="manage" element={<h2>Manage Listings</h2>} />
          <Route path="manage/new" element={<h2>Create Listing</h2>} />
          <Route path="manage/:id/edit" element={<h2>Edit Listing</h2>} />
          <Route path="listings/:id" element={<h2>Listing Details</h2>} />
          <Route path="listings/:id/request" element={<h2>Request</h2>} />
          <Route path="users/:id" element={<h2>User Details</h2>} />
          <Route path="profile" element={<h2>Profile</h2>} />
          <Route path="dashboard" element={<h2>Dashboard</h2>} />
          <Route path="transactions" element={<TransactionsPage />} />
          <Route path="transactions/:id" element={<TransactionDetails />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}





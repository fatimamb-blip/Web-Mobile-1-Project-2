import {
  BrowserRouter,
  Routes,
  Route,
  useParams,
  useNavigate
} from "react-router-dom";

import Layout from "./components/Layout";
import TransactionsPage from "./pages/TransactionsPage";
import TransactionDetails from "./pages/TransactionDetails";
import NotFoundPage from "./pages/NotFoundPage";

import MyListingsPage from "./pages/manage/MyListingsPage";
import ListingFormPage from "./pages/manage/ListingFormPage";

import { useUser } from "./shared/UserContext.jsx";
import DiscoveryPage from "./features/discovery/DiscoveryPage.jsx";
import ProfilePage from "./features/profiles/ProfilePage.jsx";
import PublicProfilePage from "./features/profiles/PublicProfilePage.jsx";
import PickupPlannerPage from "./features/pickups/PickupPlannerPage.jsx";

function ListingFormRoute({ currentUser }) {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <ListingFormPage
      currentUser={currentUser}
      listingId={id}
      onSuccess={() => navigate("/manage")}
    />
  );
}

export default function App() {
  const { user: currentUser } = useUser();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<DiscoveryPage />} />
          <Route path="favourites" element={<h2>Favourites</h2>} />
          <Route path="manage" element={<MyListingsPage currentUser={currentUser} />} />
          <Route path="manage/new" element={<ListingFormRoute currentUser={currentUser} />} />
          <Route path="manage/:id/edit" element={<ListingFormRoute currentUser={currentUser} />} />
          <Route path="listings/:id" element={<h2>Listing Details</h2>} />
          <Route path="listings/:id/request" element={<h2>Request</h2>} />
          <Route path="users/:id" element={<PublicProfilePage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="dashboard" element={<h2>Dashboard</h2>} />
          <Route path="transactions" element={<TransactionsPage />} />
          <Route path="transactions/:id" element={<TransactionDetails />} />
          <Route path="pickups" element={<PickupPlannerPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
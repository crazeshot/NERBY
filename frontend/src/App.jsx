import { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { LocationProvider } from './context/LocationContext';
import { FavouritesProvider } from './context/FavouritesContext';
import { NeedItNowProvider } from './context/NeedItNowContext';
import { AuthProvider } from './context/AuthContext';
import { MessagesProvider } from './context/MessagesContext';
import { Layout } from './components/layout/Layout';
import {
  GuestOnlyRoute,
  ProtectedRoute,
} from './components/auth/ProtectedRoute';
import { Home } from './pages/Home';
import { Explore } from './pages/Explore';
import { ListingDetails } from './pages/ListingDetails';
import { NeedItNow } from './pages/NeedItNow';
import { CreateRequirement } from './pages/CreateRequirement';
import { RequirementDetails } from './pages/RequirementDetails';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { ForgotPassword } from './pages/auth/ForgotPassword';
import { ResetPassword } from './pages/auth/ResetPassword';
import { Account } from './pages/Account';
import { CustomerOrders } from './pages/account/CustomerOrders';
import { CustomerOrderDetail } from './pages/account/CustomerOrderDetail';
import { Messages } from './pages/Messages';
import { BecomeSellerEntry } from './pages/seller/BecomeSellerEntry';
import { SellerOnboarding } from './pages/seller/SellerOnboarding';
import { SellerDashboard } from './pages/seller/SellerDashboard';
import { SellerListings } from './pages/seller/SellerListings';
import { CreateListing } from './pages/seller/CreateListing';
import { EditListing } from './pages/seller/EditListing';
import { SellerRentals } from './pages/seller/SellerRentals';
import { SellerServices } from './pages/seller/SellerServices';
import { SellerRequests } from './pages/seller/SellerRequests';
import { SellerOrders } from './pages/seller/SellerOrders';
import { SellerOrderDetail } from './pages/seller/SellerOrderDetail';
import { SellerEarnings } from './pages/seller/SellerEarnings';
import { SellerSettings } from './pages/seller/SellerSettings';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { NotFoundPage } from './pages/NotFoundPage';

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '');
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MessagesProvider>
          <LocationProvider>
          <FavouritesProvider>
            <NeedItNowProvider>
              <ScrollManager />
              <Routes>
                {/* Focused Authentication Routes */}
                <Route
                  path="/login"
                  element={
                    <GuestOnlyRoute>
                      <Login />
                    </GuestOnlyRoute>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <GuestOnlyRoute>
                      <Register />
                    </GuestOnlyRoute>
                  }
                />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                {/* Legacy auth alias redirects */}
                <Route
                  path="/sign-in"
                  element={<Navigate to="/login" replace />}
                />
                <Route
                  path="/get-started"
                  element={<Navigate to="/register" replace />}
                />

                {/* Protected Seller & Provider Portal Routes */}
                <Route
                  path="/seller/onboarding"
                  element={
                    <ProtectedRoute>
                      <SellerOnboarding />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seller/dashboard"
                  element={
                    <ProtectedRoute>
                      <SellerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seller/listings"
                  element={
                    <ProtectedRoute>
                      <SellerListings />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seller/listings/new"
                  element={
                    <ProtectedRoute>
                      <CreateListing />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seller/listings/:id/edit"
                  element={
                    <ProtectedRoute>
                      <EditListing />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seller/rentals"
                  element={
                    <ProtectedRoute>
                      <SellerRentals />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seller/services"
                  element={
                    <ProtectedRoute>
                      <SellerServices />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seller/requests"
                  element={
                    <ProtectedRoute>
                      <SellerRequests />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seller/orders"
                  element={
                    <ProtectedRoute>
                      <SellerOrders />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seller/orders/:id"
                  element={
                    <ProtectedRoute>
                      <SellerOrderDetail />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seller/earnings"
                  element={
                    <ProtectedRoute>
                      <SellerEarnings />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seller/settings"
                  element={
                    <ProtectedRoute>
                      <SellerSettings />
                    </ProtectedRoute>
                  }
                />

                {/* Main Marketplace & Account Routes with Shared Navbar + Footer */}
                <Route element={<Layout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/explore" element={<Explore />} />
                  <Route
                    path="/explore/map"
                    element={<Explore initialViewMode="map" />}
                  />
                  <Route path="/listing/:id" element={<ListingDetails />} />
                  <Route path="/need-it-now" element={<NeedItNow />} />
                  <Route
                    path="/need-it-now/new"
                    element={<CreateRequirement />}
                  />
                  <Route
                    path="/need-it-now/:id"
                    element={<RequirementDetails />}
                  />
                  <Route
                    path="/account"
                    element={
                      <ProtectedRoute>
                        <Account />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/account/orders"
                    element={
                      <ProtectedRoute>
                        <CustomerOrders />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/account/orders/:id"
                    element={
                      <ProtectedRoute>
                        <CustomerOrderDetail />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/messages"
                    element={
                      <ProtectedRoute>
                        <Messages />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/buy-sell"
                    element={
                      <PlaceholderPage
                        eyebrow="Buy & Sell (Placeholder)"
                        title="Buy and sell products nearby"
                        description="Discover new and pre-owned items from people in your neighbourhood. Full product listings are coming in an upcoming phase."
                      />
                    }
                  />
                  <Route
                    path="/rent"
                    element={
                      <PlaceholderPage
                        eyebrow="Rent & Share (Placeholder)"
                        title="Rent what you need nearby"
                        description="Borrow tools, appliances, and everyday essentials from neighbours without buying them. Rental workflows are coming in an upcoming phase."
                      />
                    }
                  />
                  <Route
                    path="/rentals"
                    element={
                      <PlaceholderPage
                        eyebrow="Rent & Share (Placeholder)"
                        title="Rent what you need nearby"
                        description="Borrow tools, appliances, and everyday essentials from neighbours without buying them. Rental workflows are coming in an upcoming phase."
                      />
                    }
                  />
                  <Route
                    path="/services"
                    element={
                      <PlaceholderPage
                        eyebrow="Local Services (Placeholder)"
                        title="Find trusted local professionals"
                        description="Discover skilled technicians, home help, and local service providers around you. Service booking is coming in an upcoming phase."
                      />
                    }
                  />
                  <Route
                    path="/become-seller"
                    element={<BecomeSellerEntry />}
                  />
                  <Route path="/sell" element={<BecomeSellerEntry />} />
                  <Route
                    path="/contact"
                    element={
                      <PlaceholderPage
                        eyebrow="Support (Placeholder)"
                        title="Contact NEARBY"
                        description="Support and community contact channels will be published here once marketplace operations launch."
                      />
                    }
                  />
                  <Route
                    path="/help"
                    element={
                      <PlaceholderPage
                        eyebrow="Support (Placeholder)"
                        title="Help Center"
                        description="Guides for buying, renting, booking services, and posting requirements will be published here in a future update."
                      />
                    }
                  />
                  <Route
                    path="/privacy"
                    element={
                      <PlaceholderPage
                        eyebrow="Legal (Placeholder)"
                        title="Privacy Policy"
                        description="NEARBY privacy terms covering location preferences, account data, and neighbourhood interactions will be published prior to public launch."
                      />
                    }
                  />
                  <Route
                    path="/terms"
                    element={
                      <PlaceholderPage
                        eyebrow="Legal (Placeholder)"
                        title="Terms & Conditions"
                        description="Platform terms governing buyers, sellers, rental hosts, and local professionals will be published prior to public launch."
                      />
                    }
                  />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </NeedItNowProvider>
          </FavouritesProvider>
          </LocationProvider>
        </MessagesProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

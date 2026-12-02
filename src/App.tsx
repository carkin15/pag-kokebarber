import { useEffect, useState } from "react";
import { AdminLayout } from "./components/admin/AdminLayout";
import { AdminLogin } from "./components/admin/AdminLogin";
import { Activities } from "./components/public/Activities";
import { Booking } from "./components/public/Booking";
import { Characters } from "./components/public/Characters";
import { Contact } from "./components/public/Contact";
import { Experience } from "./components/public/Experience";
import { Footer } from "./components/public/Footer";
import { Hero } from "./components/public/Hero";
import { Navbar } from "./components/public/Navbar";
import { Testimonials } from "./components/public/Testimonials";
import { Values } from "./components/public/Values";
import { UserDashboard } from "./components/user/UserDashboard";
import { AuthUserProfile, authService } from "./services/authService";
import { storageService } from "./services/storageService";
import {
  ActivityItem,
  BookingItem,
  CharacterItem,
  SiteConfig,
  SiteMetrics,
  TestimonialItem,
  ValueItem,
} from "./types/project";

const INACTIVITY_TIMEOUT_MS = 3 * 60 * 1000; // 3 minutos

export function App() {
  const [view, setView] = useState<"public" | "login" | "admin" | "user">("public");
  const [currentUser, setCurrentUser] = useState<AuthUserProfile | null>(() =>
    authService.getCurrentUser()
  );
  const [config, setConfig] = useState<SiteConfig>(() => storageService.getConfig());
  const [characters, setCharacters] = useState<CharacterItem[]>(() =>
    storageService.getCharacters()
  );
  const [activities, setActivities] = useState<ActivityItem[]>(() =>
    storageService.getActivities()
  );
  const [values, setValues] = useState<ValueItem[]>(() => storageService.getValues());
  const [bookings, setBookings] = useState<BookingItem[]>(() => storageService.getBookings());
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(() =>
    storageService.getTestimonials()
  );
  const [metrics, setMetrics] = useState<SiteMetrics>(() => storageService.getMetrics());

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("reset") === "1" || window.location.hash.includes("type=recovery")) {
      setView("login");
    }
  }, []);

  useEffect(() => {
    storageService.trackPageView();
    void storageService.syncFromCloud();
    void authService.syncSession().then((u) => setCurrentUser(u));

    const refresh = () => {
      setConfig(storageService.getConfig());
      setCharacters(storageService.getCharacters());
      setActivities(storageService.getActivities());
      setValues(storageService.getValues());
      setBookings(storageService.getBookings());
      setTestimonials(storageService.getTestimonials());
      setMetrics(storageService.getMetrics());
    };

    const refreshAuth = () => {
      setCurrentUser(authService.getCurrentUser());
    };

    window.addEventListener("amarce-storage-updated", refresh);
    window.addEventListener("amarce-auth-changed", refreshAuth);
    return () => {
      window.removeEventListener("amarce-storage-updated", refresh);
      window.removeEventListener("amarce-auth-changed", refreshAuth);
    };
  }, []);

  // Cierre automático de sesión tras 3 minutos de inactividad
  useEffect(() => {
    if (!currentUser && view !== "admin" && view !== "user") return;

    let timerId: number | undefined;

    const handleTimeout = () => {
      void authService.signOut().then(() => {
        setCurrentUser(null);
        setView("public");
      });
    };

    const resetInactivityTimer = () => {
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
      timerId = window.setTimeout(handleTimeout, INACTIVITY_TIMEOUT_MS);
    };

    const activityEvents: Array<keyof WindowEventMap> = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
    ];

    resetInactivityTimer();
    activityEvents.forEach((evt) =>
      window.addEventListener(evt, resetInactivityTimer, { passive: true })
    );

    return () => {
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
      activityEvents.forEach((evt) =>
        window.removeEventListener(evt, resetInactivityTimer)
      );
    };
  }, [currentUser, view]);

  function handleOpenAuthOrPanel() {
    if (!currentUser) {
      setView("login");
    } else if (currentUser.role === "admin") {
      setView("admin");
    } else {
      setView("user");
    }
  }

  async function handleLogoutSession() {
    await authService.signOut();
    setCurrentUser(null);
    setView("public");
  }

  if (view === "login") {
    return (
      <AdminLogin
        config={config}
        onSuccess={(profile) => {
          setCurrentUser(profile);
          setView(profile.role === "admin" ? "admin" : "user");
        }}
        onCancel={() => setView("public")}
      />
    );
  }

  if (view === "admin") {
    return (
      <AdminLayout
        config={config}
        characters={characters}
        activities={activities}
        values={values}
        bookings={bookings}
        testimonials={testimonials}
        metrics={metrics}
        onSaveConfig={async (c) => {
          await storageService.saveConfig(c);
          setConfig(c);
        }}
        onSaveCharacters={async (list, onProgress) => {
          await storageService.saveCharacters(list, onProgress);
          setCharacters(list);
        }}
        onSaveActivities={async (list) => {
          await storageService.saveActivities(list);
          setActivities(list);
        }}
        onSaveValues={async (list) => {
          await storageService.saveValues(list);
          setValues(list);
        }}
        onUpdateBookings={(list) => {
          void storageService.saveBookings(list);
          setBookings(list);
        }}
        onUpdateTestimonials={(list) => {
          void storageService.saveTestimonials(list);
          setTestimonials(list);
        }}
        onLogout={() => void handleLogoutSession()}
        onExitAdmin={() => setView("public")}
      />
    );
  }

  if (view === "user" && currentUser) {
    return (
      <UserDashboard
        user={currentUser}
        config={config}
        bookings={bookings}
        onUpdateBookings={(list) => {
          void storageService.saveBookings(list);
          setBookings(list);
        }}
        onAddTestimonial={(t) => {
          storageService.addTestimonial(t);
          setTestimonials(storageService.getTestimonials());
        }}
        onUserUpdated={(updated) => setCurrentUser(updated)}
        onLogout={() => void handleLogoutSession()}
        onBackToSite={() => setView("public")}
      />
    );
  }

  return (
    <div className="site-shell">
      <Navbar
        config={config}
        currentUser={currentUser}
        onOpenAuth={handleOpenAuthOrPanel}
      />
      <main>
        <Hero config={config} onBookingClick={() => storageService.trackBookingClick()} />
        <Experience config={config} />
        <Characters
          characters={characters}
          onCharacterInteract={(name) => storageService.trackCharacterClick(name)}
        />
        <Activities activities={activities} />
        <Values values={values} />
        <Testimonials
          testimonials={testimonials}
          onAddTestimonial={(t) => {
            storageService.addTestimonial(t);
            setTestimonials(storageService.getTestimonials());
          }}
        />
        <Booking
          config={config}
          activities={activities}
          bookings={bookings}
          onNewBooking={(b) => {
            storageService.addBooking(b);
            setBookings(storageService.getBookings());
          }}
        />
        <Contact config={config} />
      </main>
      <Footer config={config} />
    </div>
  );
}

export default App;
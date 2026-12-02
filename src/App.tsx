import { useEffect, useState } from "react";
import { AdminLayout } from "./components/admin/AdminLayout";
import { AdminLogin } from "./components/admin/AdminLogin";
import { About } from "./components/public/About";
import { Booking } from "./components/public/Booking";
import { Contact } from "./components/public/Contact";
import { Footer } from "./components/public/Footer";
import { Gallery } from "./components/public/Gallery";
import { Hero } from "./components/public/Hero";
import { Navbar } from "./components/public/Navbar";
import { Services } from "./components/public/Services";
import { Testimonials } from "./components/public/Testimonials";
import { AuthUserProfile, authService } from "./services/authService";
import { storageService } from "./services/storageService";
import {
  BookingItem,
  GalleryItem,
  ServiceItem,
  SiteConfig,
  SiteMetrics,
  TestimonialItem,
} from "./types/project";

const INACTIVITY_TIMEOUT_MS = 3 * 60 * 1000;

export function App() {
  const [view, setView] = useState<"public" | "login" | "admin">("public");
  const [activeSection, setActiveSection] = useState<string>("inicio");
  const [currentUser, setCurrentUser] = useState<AuthUserProfile | null>(() =>
    authService.getCurrentUser()
  );
  const [config, setConfig] = useState<SiteConfig>(() => storageService.getConfig());
  const [gallery, setGallery] = useState<GalleryItem[]>(() =>
    storageService.getGallery()
  );
  const [services, setServices] = useState<ServiceItem[]>(() =>
    storageService.getServices()
  );
  const [bookings, setBookings] = useState<BookingItem[]>(() =>
    storageService.getBookings()
  );
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(() =>
    storageService.getTestimonials()
  );
  const [metrics, setMetrics] = useState<SiteMetrics>(() =>
    storageService.getMetrics()
  );

  // Acceso oculto por URL (/kokebarber-admin o ?acceso=koke-panel) + limpieza automática
  useEffect(() => {
    const path = window.location.pathname.toLowerCase();
    const params = new URLSearchParams(window.location.search);

    const isRecovery =
      params.get("reset") === "1" || window.location.hash.includes("type=recovery");
    const isSecretRoute =
      path === "/kokebarber-admin" || params.get("acceso") === "koke-panel";

    if (isRecovery || isSecretRoute) {
      setView("login");
      if (isSecretRoute) {
        window.history.replaceState({}, document.title, "/");
      }
    }
  }, []);

  // Sincronización con Supabase y eventos locales
  useEffect(() => {
    storageService.trackPageView();
    void storageService.syncFromCloud();
    void authService.syncSession().then((u) => setCurrentUser(u));

    const refresh = () => {
      setConfig(storageService.getConfig());
      setGallery(storageService.getGallery());
      setServices(storageService.getServices());
      setBookings(storageService.getBookings());
      setTestimonials(storageService.getTestimonials());
      setMetrics(storageService.getMetrics());
    };

    const refreshAuth = () => {
      setCurrentUser(authService.getCurrentUser());
    };

    window.addEventListener("kokebarber-storage-updated", refresh);
    window.addEventListener("kokebarber-auth-changed", refreshAuth);
    return () => {
      window.removeEventListener("kokebarber-storage-updated", refresh);
      window.removeEventListener("kokebarber-auth-changed", refreshAuth);
    };
  }, []);

  // Detector de sección activa al hacer scroll en la vista pública
  useEffect(() => {
    if (view !== "public") return;

    const sectionIds = [
      "inicio",
      "quienes-somos",
      "galeria",
      "servicios",
      "testimonios",
      "reservas",
      "contacto",
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: "-35% 0px -45% 0px",
        threshold: 0.05,
      }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [view]);

  // Cierre automático de sesión admin tras 3 minutos de inactividad
  useEffect(() => {
    if (!currentUser && view !== "admin") return;

    let timerId: number | undefined;

    const handleTimeout = () => {
      void authService.signOut().then(() => {
        setCurrentUser(null);
        setView("public");
      });
    };

    const resetInactivityTimer = () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      timerId = window.setTimeout(handleTimeout, INACTIVITY_TIMEOUT_MS);
    };

    const events: Array<keyof WindowEventMap> = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
    ];

    resetInactivityTimer();
    events.forEach((evt) =>
      window.addEventListener(evt, resetInactivityTimer, { passive: true })
    );

    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      events.forEach((evt) => window.removeEventListener(evt, resetInactivityTimer));
    };
  }, [currentUser, view]);

  function handleSecretAdminTrigger() {
    if (currentUser) {
      setView("admin");
    } else {
      setView("login");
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
          setView("admin");
        }}
        onCancel={() => setView("public")}
      />
    );
  }

  if (view === "admin") {
    return (
      <AdminLayout
        config={config}
        gallery={gallery}
        services={services}
        bookings={bookings}
        testimonials={testimonials}
        metrics={metrics}
        onSaveConfig={async (c) => {
          await storageService.saveConfig(c);
          setConfig(c);
        }}
        onSaveGallery={async (list, onProgress) => {
          await storageService.saveGallery(list, onProgress);
          setGallery(list);
        }}
        onSaveServices={async (list) => {
          await storageService.saveServices(list);
          setServices(list);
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

  return (
    <div className="site-shell">
      <Navbar config={config} activeSection={activeSection} />
      <main>
        <Hero
          config={config}
          onBookingClick={() => storageService.trackBookingClick()}
        />
        <About config={config} />
        <Gallery gallery={gallery} />
        <Services services={services} />
        <Testimonials
          testimonials={testimonials}
          onAddTestimonial={(t) => {
            storageService.addTestimonial(t);
            setTestimonials(storageService.getTestimonials());
          }}
        />
        <Booking
          config={config}
          services={services}
          bookings={bookings}
          onNewBooking={(b) => {
            storageService.addBooking(b);
            setBookings(storageService.getBookings());
          }}
        />
        <Contact config={config} />
      </main>
      <Footer config={config} onSecretAdmin={handleSecretAdminTrigger} />
    </div>
  );
}

export default App;
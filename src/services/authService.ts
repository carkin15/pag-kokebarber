import { hasSupabase, supabase } from "./supabaseClient";

export interface AuthUserProfile {
  id: string;
  email: string;
  fullName: string;
  role: "admin";
}

const LOCAL_SESSION_KEY = "kokebarber_auth_session_v1";

function saveCurrentSession(profile: AuthUserProfile | null) {
  if (profile) {
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(profile));
  } else {
    localStorage.removeItem(LOCAL_SESSION_KEY);
  }
  window.dispatchEvent(new Event("kokebarber-auth-changed"));
}

export const authService = {
  getCurrentUser(): AuthUserProfile | null {
    try {
      const raw = localStorage.getItem(LOCAL_SESSION_KEY);
      return raw ? (JSON.parse(raw) as AuthUserProfile) : null;
    } catch {
      return null;
    }
  },

  async syncSession(): Promise<AuthUserProfile | null> {
    if (!hasSupabase || !supabase) {
      return authService.getCurrentUser();
    }

    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      saveCurrentSession(null);
      return null;
    }

    const profile: AuthUserProfile = {
      id: data.user.id,
      email: data.user.email || "",
      fullName:
        (data.user.user_metadata?.full_name as string) || "Koke Barber Admin",
      role: "admin",
    };

    saveCurrentSession(profile);
    return profile;
  },

  async signIn(params: {
    email: string;
    password: string;
    adminEmail?: string;
    adminPassword?: string;
    barberName?: string;
  }): Promise<AuthUserProfile> {
    const emailClean = params.email.trim().toLowerCase();

    if (!emailClean || !params.password) {
      throw new Error("Ingresa tu correo y contraseña.");
    }

    if (hasSupabase && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailClean,
        password: params.password,
      });

      if (error || !data.user) {
        throw new Error(
          "Correo o contraseña incorrectos (verifica que el usuario exista en Supabase Auth)."
        );
      }

      const profile: AuthUserProfile = {
        id: data.user.id,
        email: data.user.email || emailClean,
        fullName:
          (data.user.user_metadata?.full_name as string) ||
          params.barberName ||
          "Koke Barber Admin",
        role: "admin",
      };

      saveCurrentSession(profile);
      return profile;
    }

    throw new Error(
      "Supabase no está configurado en el archivo .env para iniciar sesión."
    );
  },

  async sendPasswordReset(email: string): Promise<void> {
    const emailClean = email.trim().toLowerCase();
    if (!emailClean) {
      throw new Error("Ingresa tu correo para enviar el código o enlace.");
    }

    if (hasSupabase && supabase) {
      const redirectTo = `${window.location.origin}/?reset=1`;
      const { error } = await supabase.auth.resetPasswordForEmail(emailClean, {
        redirectTo,
      });
      if (error) {
        throw new Error(error.message);
      }
      return;
    }

    throw new Error(
      "Para recuperar clave por correo debes tener Supabase Auth conectado."
    );
  },

  async verifyResetCodeAndSetPassword(params: {
    email: string;
    code?: string;
    newPassword: string;
  }): Promise<void> {
    const emailClean = params.email.trim().toLowerCase();
    const cleanCode = (params.code || "").trim();

    if (params.newPassword.length < 6) {
      throw new Error("La nueva contraseña debe tener al menos 6 caracteres.");
    }

    if (hasSupabase && supabase) {
      if (cleanCode) {
        const { error: otpError } = await supabase.auth.verifyOtp({
          email: emailClean,
          token: cleanCode,
          type: "recovery",
        });
        if (otpError) {
          throw new Error("El código ingresado no es válido o ya expiró.");
        }
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: params.newPassword,
      });
      if (updateError) {
        throw new Error(
          updateError.message ||
            "Abre el enlace desde tu correo o ingresa el código válido antes de cambiar la clave."
        );
      }
      return;
    }

    throw new Error("No se pudo actualizar la contraseña.");
  },

  async signOut(): Promise<void> {
    if (hasSupabase && supabase) {
      await supabase.auth.signOut();
    }
    saveCurrentSession(null);
  },
};
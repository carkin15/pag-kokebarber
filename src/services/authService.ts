import { hasSupabase, supabase } from "./supabaseClient";

export interface AuthUserProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: "admin" | "user";
}

const LOCAL_SESSION_KEY = "amarce_auth_session_v1";
const LOCAL_USERS_KEY = "amarce_local_users_v1";

interface LocalUserRecord extends AuthUserProfile {
  password: string;
}

function readLocalUsers(): LocalUserRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? (JSON.parse(raw) as LocalUserRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users: LocalUserRecord[]) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

function saveCurrentSession(profile: AuthUserProfile | null) {
  if (profile) {
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(profile));
  } else {
    localStorage.removeItem(LOCAL_SESSION_KEY);
  }
  window.dispatchEvent(new Event("amarce-auth-changed"));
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

    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      const cached = authService.getCurrentUser();
      if (cached?.id === "local-admin") return cached;
      saveCurrentSession(null);
      return null;
    }

    const { data: profileRow } = await supabase
      .from("user_profiles")
      .select("*")
      .eq("id", data.user.id)
      .maybeSingle();

    const isAdminEmail =
      data.user.email?.toLowerCase() === "abrazo.de.amor81@gmail.com";

    const profile: AuthUserProfile = {
      id: data.user.id,
      email: data.user.email || "",
      fullName:
        profileRow?.full_name ||
        (data.user.user_metadata?.full_name as string) ||
        data.user.email?.split("@")[0] ||
        "Usuario",
      phone: profileRow?.phone || (data.user.user_metadata?.phone as string) || "",
      role: profileRow?.role === "admin" || isAdminEmail ? "admin" : "user",
    };

    saveCurrentSession(profile);
    return profile;
  },

  async signUpUser(params: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<AuthUserProfile> {
    const emailClean = params.email.trim().toLowerCase();

    if (hasSupabase && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: emailClean,
        password: params.password,
        options: {
          data: {
            full_name: params.fullName.trim(),
            phone: params.phone.trim(),
          },
        },
      });

      if (error) throw new Error(error.message);
      if (!data.user) throw new Error("No se pudo crear la cuenta.");

      const profile: AuthUserProfile = {
        id: data.user.id,
        email: emailClean,
        fullName: params.fullName.trim(),
        phone: params.phone.trim(),
        role: "user",
      };

      await supabase.from("user_profiles").upsert({
        id: data.user.id,
        email: emailClean,
        full_name: profile.fullName,
        phone: profile.phone,
        role: "user",
      });

      saveCurrentSession(profile);
      return profile;
    }

    const users = readLocalUsers();
    if (users.some((u) => u.email === emailClean)) {
      throw new Error("Ya existe una cuenta registrada con este correo.");
    }

    const created: LocalUserRecord = {
      id: `usr-${Date.now()}`,
      email: emailClean,
      fullName: params.fullName.trim(),
      phone: params.phone.trim(),
      role: "user",
      password: params.password,
    };
    writeLocalUsers([...users, created]);
    const { password: _ignored, ...safeProfile } = created;
    saveCurrentSession(safeProfile);
    return safeProfile;
  },

  async signIn(params: {
    email: string;
    password: string;
    adminEmail: string;
    adminPassword: string;
  }): Promise<AuthUserProfile> {
    const emailClean = params.email.trim().toLowerCase();

    // Respaldo directo para la Profe si aún no crea su usuario en Supabase Auth
    if (
      emailClean === params.adminEmail.trim().toLowerCase() &&
      params.password === params.adminPassword
    ) {
      if (hasSupabase && supabase) {
        const { data } = await supabase.auth.signInWithPassword({
          email: emailClean,
          password: params.password,
        });
        if (data.user) {
          const synced = await authService.syncSession();
          if (synced) return { ...synced, role: "admin" };
        }
      }

      const adminProfile: AuthUserProfile = {
        id: "local-admin",
        email: emailClean,
        fullName: "Profe Carolina",
        phone: "",
        role: "admin",
      };
      saveCurrentSession(adminProfile);
      return adminProfile;
    }

    if (hasSupabase && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailClean,
        password: params.password,
      });

      if (error) {
        throw new Error("Correo o contraseña incorrectos.");
      }

      if (data.user) {
        const synced = await authService.syncSession();
        if (synced) return synced;
      }
    }

    const users = readLocalUsers();
    const found = users.find(
      (u) => u.email === emailClean && u.password === params.password
    );
    if (!found) {
      throw new Error("Correo o contraseña incorrectos.");
    }

    const { password: _ignored, ...safeProfile } = found;
    saveCurrentSession(safeProfile);
    return safeProfile;
  },

  async updateProfile(patch: {
    fullName: string;
    phone: string;
  }): Promise<AuthUserProfile> {
    const current = authService.getCurrentUser();
    if (!current) throw new Error("No hay sesión activa.");

    const updated: AuthUserProfile = {
      ...current,
      fullName: patch.fullName.trim(),
      phone: patch.phone.trim(),
    };

    if (hasSupabase && supabase && current.id !== "local-admin") {
      await supabase.auth.updateUser({
        data: {
          full_name: updated.fullName,
          phone: updated.phone,
        },
      });
      await supabase.from("user_profiles").upsert({
        id: current.id,
        email: current.email,
        full_name: updated.fullName,
        phone: updated.phone,
        role: current.role,
      });
    } else {
      const users = readLocalUsers();
      writeLocalUsers(
        users.map((u) =>
          u.id === current.id
            ? { ...u, fullName: updated.fullName, phone: updated.phone }
            : u
        )
      );
    }

    saveCurrentSession(updated);
    return updated;
  },

  async deleteAccountWithPassword(password: string): Promise<void> {
    const current = authService.getCurrentUser();
    if (!current) throw new Error("No hay sesión activa.");
    if (current.role === "admin") {
      throw new Error("La cuenta de administración no puede eliminarse desde aquí.");
    }

    if (hasSupabase && supabase) {
      // 1. Verificar contraseña actual antes de permitir eliminar
      const { error: verifyErr } = await supabase.auth.signInWithPassword({
        email: current.email,
        password,
      });
      if (verifyErr) {
        throw new Error("La contraseña ingresada es incorrecta. No se eliminó la cuenta.");
      }

      // 2. Ejecutar borrado seguro en Supabase
      const { error: rpcErr } = await supabase.rpc("delete_own_user_account");
      if (rpcErr) {
        throw new Error(`No se pudo eliminar la cuenta: ${rpcErr.message}`);
      }

      await supabase.auth.signOut();
      saveCurrentSession(null);
      return;
    }

    const users = readLocalUsers();
    const found = users.find((u) => u.id === current.id);
    if (!found || found.password !== password) {
      throw new Error("La contraseña ingresada es incorrecta. No se eliminó la cuenta.");
    }

    writeLocalUsers(users.filter((u) => u.id !== current.id));
    saveCurrentSession(null);
  },

  async sendPasswordReset(email: string): Promise<void> {
    const emailClean = email.trim().toLowerCase();
    if (!emailClean) {
      throw new Error("Ingresa tu correo de Gmail para enviar el código o enlace.");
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

    const users = readLocalUsers();
    if (!users.some((u) => u.email === emailClean)) {
      throw new Error("No existe una cuenta registrada con ese correo.");
    }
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
            "Abre el enlace desde tu correo de Gmail o ingresa el código válido antes de cambiar la clave."
        );
      }
      return;
    }

    const users = readLocalUsers();
    const idx = users.findIndex((u) => u.email === emailClean);
    if (idx === -1) {
      throw new Error("No se encontró la cuenta para actualizar la contraseña.");
    }
    users[idx] = { ...users[idx], password: params.newPassword };
    writeLocalUsers(users);
  },

  async signOut(): Promise<void> {
    if (hasSupabase && supabase) {
      await supabase.auth.signOut();
    }
    saveCurrentSession(null);
  },
};
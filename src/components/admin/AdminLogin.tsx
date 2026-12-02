import { FormEvent, useEffect, useState } from "react";
import { AuthUserProfile, authService } from "../../services/authService";
import { SiteConfig } from "../../types/project";
import { Icon } from "../common/Icon";

type AuthMode = "login" | "forgot";

export function AdminLogin({
  config,
  onSuccess,
  onCancel,
}: {
  config: SiteConfig;
  onSuccess: (profile: AuthUserProfile) => void;
  onCancel: () => void;
}) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [resetSent, setResetSent] = useState(false);
  const [gmailCode, setGmailCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("reset") === "1" || window.location.hash.includes("type=recovery")) {
      setMode("forgot");
      setResetSent(true);
      setInfoMsg("Enlace de recuperación detectado. Escribe tu nueva contraseña.");
    }
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setInfoMsg("");
    setLoading(true);

    try {
      if (mode === "login") {
        const profile = await authService.signIn({
          email,
          password,
          adminEmail: config.adminEmail,
          adminPassword: config.adminPassword,
          barberName: config.barberName,
        });
        onSuccess(profile);
      } else {
        if (!resetSent) {
          await authService.sendPasswordReset(email);
          setResetSent(true);
          setInfoMsg(
            `Enviamos un correo a ${email.trim()} con el enlace y/o código de recuperación.`
          );
        } else {
          if (newPassword.length < 6) {
            throw new Error("La nueva contraseña debe tener al menos 6 caracteres.");
          }
          if (newPassword !== confirmNewPassword) {
            throw new Error("Las nuevas contraseñas no coinciden.");
          }
          await authService.verifyResetCodeAndSetPassword({
            email,
            code: gmailCode,
            newPassword,
          });
          setPassword("");
          setGmailCode("");
          setNewPassword("");
          setConfirmNewPassword("");
          setResetSent(false);
          setMode("login");
          setInfoMsg("✓ Contraseña actualizada. Inicia sesión con tu nueva clave.");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#f5f5f5] flex items-center justify-center p-6">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="w-full max-w-md bg-[#141414] rounded-3xl p-8 shadow-2xl border border-[#d4af37]/30 grid gap-5"
      >
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full bg-[#b91c1c]/20 border border-[#d4af37]/50 text-xs font-bold uppercase tracking-wider text-[#d4af37]">
            {config.brandName} • Admin
          </span>
          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-semibold text-[#a3a3a3] hover:text-white cursor-pointer"
          >
            ← Volver a la web
          </button>
        </div>

        <div>
          <h1 className="text-3xl text-[#f5f5f5]">
            {mode === "login" ? "Acceso Barbería" : "Recuperar clave"}
          </h1>
          <p className="text-xs text-[#a3a3a3] mt-1">
            {mode === "login"
              ? "Panel privado de administración de agenda, fotos y tarifas."
              : "Ingresa tu correo administrativo para restablecer la contraseña."}
          </p>
        </div>

        <label className="grid gap-1.5 text-xs font-bold uppercase tracking-wider text-[#c9b38c]">
          Correo de administrador
          <input
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            placeholder="kokebarber@ejemplo.cl"
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-4 py-3 text-sm text-[#f5f5f5] font-normal"
          />
        </label>

        {mode === "login" && (
          <div className="grid gap-1.5">
            <label className="grid gap-1.5 text-xs font-bold uppercase tracking-wider text-[#c9b38c]">
              Contraseña
              <input
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder="••••••••"
                className="border border-white/15 bg-[#0a0a0a] rounded-xl px-4 py-3 text-sm text-[#f5f5f5] font-normal"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setMode("forgot");
                setResetSent(false);
                setError("");
                setInfoMsg("");
              }}
              className="justify-self-end text-xs font-semibold text-[#d4af37] hover:underline cursor-pointer"
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>
        )}

        {mode === "forgot" && resetSent && (
          <>
            <label className="grid gap-1.5 text-xs font-bold uppercase tracking-wider text-[#c9b38c]">
              Código recibido en correo (si aplica)
              <input
                type="text"
                value={gmailCode}
                onChange={(e) => setGmailCode(e.target.value)}
                placeholder="Ej. 12345678"
                className="border border-white/15 bg-[#0a0a0a] rounded-xl px-4 py-3 text-sm text-[#f5f5f5] font-normal"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-bold uppercase tracking-wider text-[#c9b38c]">
              Nueva contraseña
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="border border-white/15 bg-[#0a0a0a] rounded-xl px-4 py-3 text-sm text-[#f5f5f5] font-normal"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-bold uppercase tracking-wider text-[#c9b38c]">
              Repetir nueva contraseña
              <input
                type="password"
                required
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Repite tu nueva contraseña"
                className="border border-white/15 bg-[#0a0a0a] rounded-xl px-4 py-3 text-sm text-[#f5f5f5] font-normal"
              />
            </label>
          </>
        )}

        {infoMsg && (
          <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-xs font-semibold">
            {infoMsg}
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-[#b91c1c]/20 border border-[#b91c1c] text-red-200 text-xs font-semibold">
            {error}
          </div>
        )}

        <button type="submit" disabled={loading} className="button w-full">
          {loading
            ? "Procesando..."
            : mode === "login"
            ? "Entrar al Panel"
            : !resetSent
            ? "Enviar correo de recuperación"
            : "Guardar nueva contraseña"}{" "}
          <Icon name="arrow" size={18} />
        </button>

        {mode === "forgot" && (
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setResetSent(false);
              setError("");
            }}
            className="text-xs font-semibold text-[#a3a3a3] hover:text-white underline cursor-pointer justify-self-center"
          >
            ← Volver a iniciar sesión
          </button>
        )}
      </form>
    </div>
  );
}
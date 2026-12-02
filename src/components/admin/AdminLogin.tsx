import { FormEvent, useEffect, useState } from "react";
import { AuthUserProfile, authService } from "../../services/authService";
import { SiteConfig } from "../../types/project";
import { Icon } from "../common/Icon";

type AuthMode = "login" | "register" | "forgot";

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
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Estados de recuperación de contraseña por Gmail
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
      setInfoMsg("Enlace de recuperación detectado. Escribe tu nueva contraseña para cambiarla.");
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
        });
        onSuccess(profile);
      } else if (mode === "register") {
        if (fullName.trim().length < 2) {
          throw new Error("Ingresa tu nombre y apellido.");
        }
        if (password.length < 6) {
          throw new Error("La contraseña debe tener al menos 6 caracteres.");
        }
        if (password !== confirmPassword) {
          throw new Error("Las contraseñas no coinciden.");
        }

        const profile = await authService.signUpUser({
          fullName,
          email,
          phone,
          password,
        });
        onSuccess(profile);
      } else {
        if (!resetSent) {
          await authService.sendPasswordReset(email);
          setResetSent(true);
          setInfoMsg(
            `Enviamos un correo a ${email.trim()} con el enlace y/o código de verificación. Revísalo (y spam).`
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
          setInfoMsg("✓ Contraseña actualizada. Ahora puedes iniciar sesión con tu nueva clave.");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#bee3f8]/40 flex items-center justify-center p-6">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="w-full max-w-md bg-white rounded-3xl p-8 shadow-xl border border-slate-100 grid gap-5"
      >
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full bg-[#98d8aa] text-xs font-extrabold uppercase tracking-wider text-[#2d3748]">
            {config.brandName} • Acceso
          </span>
          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-bold text-slate-500 hover:text-[#ff7a6e] cursor-pointer"
          >
            ← Volver a la web
          </button>
        </div>

        {mode !== "forgot" && (
          <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-[#bee3f8]/60 gap-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
                setInfoMsg("");
              }}
              className={`py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                mode === "login"
                  ? "bg-white text-[#2d3748] shadow-sm"
                  : "text-slate-600 hover:text-[#2d3748]"
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
                setInfoMsg("");
              }}
              className={`py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                mode === "register"
                  ? "bg-white text-[#2d3748] shadow-sm"
                  : "text-slate-600 hover:text-[#2d3748]"
              }`}
            >
              Registrarse
            </button>
          </div>
        )}

        <div>
          <h1 className="text-3xl text-[#2d3748]">
            {mode === "login"
              ? "Bienvenido/a de vuelta"
              : mode === "register"
              ? "Crea tu cuenta"
              : "Recuperar contraseña"}
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            {mode === "login"
              ? "Ingresa con tu correo y contraseña para acceder a tu panel."
              : mode === "register"
              ? "Regístrate como familia o institución para gestionar tus reservas y opiniones."
              : "Te enviaremos un enlace y código a tu correo de Gmail para cambiar tu contraseña."}
          </p>
        </div>

        {mode === "register" && (
          <>
            <label className="grid gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2d3748]">
              Nombre y apellido
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ej. Camila Rojas"
                className="border border-slate-300 rounded-xl px-4 py-3 text-sm font-normal"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2d3748]">
              Teléfono (opcional)
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+56 9 1234 5678"
                className="border border-slate-300 rounded-xl px-4 py-3 text-sm font-normal"
              />
            </label>
          </>
        )}

        <label className="grid gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2d3748]">
          Correo electrónico (Gmail)
          <input
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            placeholder="nombre@gmail.com"
            className="border border-slate-300 rounded-xl px-4 py-3 text-sm font-normal"
          />
        </label>

        {mode === "login" && (
          <div className="grid gap-1.5">
            <label className="grid gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2d3748]">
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
                className="border border-slate-300 rounded-xl px-4 py-3 text-sm font-normal"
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
              className="justify-self-end text-xs font-bold text-[#ff7a6e] hover:underline cursor-pointer"
            >
              ¿Se te olvidó la contraseña?
            </button>
          </div>
        )}

        {mode === "register" && (
          <>
            <label className="grid gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2d3748]">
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
                className="border border-slate-300 rounded-xl px-4 py-3 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2d3748]">
              Repetir contraseña
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setError("");
                }}
                placeholder="••••••••"
                className="border border-slate-300 rounded-xl px-4 py-3 text-sm font-normal"
              />
            </label>
          </>
        )}

        {mode === "forgot" && resetSent && (
          <>
            <label className="grid gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2d3748]">
              Código recibido en Gmail (si usas código)
              <input
                type="text"
                value={gmailCode}
                onChange={(e) => setGmailCode(e.target.value)}
                placeholder="Ej. 12345678"
                className="border border-slate-300 rounded-xl px-4 py-3 text-sm font-normal"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2d3748]">
              Nueva contraseña
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="border border-slate-300 rounded-xl px-4 py-3 text-sm font-normal"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2d3748]">
              Repetir nueva contraseña
              <input
                type="password"
                required
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Repite tu nueva contraseña"
                className="border border-slate-300 rounded-xl px-4 py-3 text-sm font-normal"
              />
            </label>
          </>
        )}

        {infoMsg && (
          <div className="p-3 rounded-xl bg-[#98d8aa]/30 text-[#2d3748] text-xs font-bold">
            {infoMsg}
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-[#ff7a6e]/15 text-[#b83227] text-xs font-bold">
            {error}
          </div>
        )}

        <button type="submit" disabled={loading} className="button w-full">
          {loading
            ? "Procesando..."
            : mode === "login"
            ? "Iniciar sesión"
            : mode === "register"
            ? "Crear mi cuenta"
            : !resetSent
            ? "Enviar código y enlace a Gmail"
            : "Cambiar contraseña"}{" "}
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
            className="text-xs font-bold text-slate-500 hover:text-[#2d3748] underline cursor-pointer justify-self-center"
          >
            ← Volver a iniciar sesión
          </button>
        )}
      </form>
    </div>
  );
}
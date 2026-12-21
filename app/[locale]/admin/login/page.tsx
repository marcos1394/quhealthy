"use client";
/* eslint-disable react-doctor/rerender-defer-reads-hook */

import React, { useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, Loader2, ArrowRight, LockKeyhole } from "lucide-react";
import { toast } from "react-toastify";
import { Turnstile } from "@marsidev/react-turnstile";
import apiClient from "@/lib/axios";
import { useSessionStore } from "@/stores/SessionStore";

function getSafeRedirectPath(rawUrl: string | null, fallback: string): string {
  if (!rawUrl) return fallback;
  const trimmed = rawUrl.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\") ||
    trimmed.includes("\\") ||
    /^\/([a-zA-Z]{2}\/)?admin\/login(\/|\?|$)/.test(trimmed)
  ) {
    return fallback;
  }
  return trimmed;
}

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [captchaToken, setCaptchaToken] = useState<string>("");
  const turnstileRef = useRef<any>(null);
  const isIntentionalSubmitRef = useRef(false);

  const processLogin = async (token: string) => {
    try {
      setLoginError(null);
      const response = await apiClient.post("/api/auth/admin/login", {
        email,
        password,
        captchaToken: token,
      });

      // Las cookies HttpOnly (refreshToken y __Secure-userRole) son emitidas directamente
      // por Spring Boot (/api/auth/admin/login) con Domain=quhealthy.org. Guardamos sesión en RAM.
      useSessionStore.getState().setSession({
        ...response.data,
        token: response.data.token,
        role: response.data.role || "ROLE_ADMIN",
        user: response.data.user || null,
        status: response.data.status || ("ACTIVE" as any),
      });

      toast.success("Bienvenido al panel de administración");

      const safeCallbackUrl = getSafeRedirectPath(
        searchParams.get("callbackUrl"),
        "/admin/dashboard"
      );
      router.replace(safeCallbackUrl);
    } catch (error: any) {
      console.error("Error logging in admin:", error);
      const msg =
        error.response?.data?.message ||
        "Credenciales inválidas o sin permisos.";
      setLoginError(msg);
      toast.error(msg);
      // Reset state on error
      turnstileRef.current?.reset();
      setCaptchaToken("");
      isIntentionalSubmitRef.current = false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    isIntentionalSubmitRef.current = true;
    if (captchaToken) {
      processLogin(captchaToken);
    } else {
      turnstileRef.current?.execute();
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col justify-center items-center p-4 selection:bg-medical-500/30">
      {/* Ambient Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-1/4 left-1/4 w-[50%] h-[50%] rounded-full bg-slate-100 blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[50%] h-[50%] rounded-full bg-slate-50 blur-[120px]" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center shadow-lg">
            <ShieldCheck className="w-8 h-8 text-slate-800" />
          </div>
        </div>

        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            QuHealthy Admin
          </h1>
          <p className="text-slate-500 mt-2">
            Acceso restringido a personal autorizado
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xl backdrop-blur-xl">
          <form onSubmit={handleLoginSubmit} className="space-y-6" noValidate>
            {/* Anuncio accesible de errores para lectores de pantalla */}
            {loginError && (
              <div
                id="admin-login-error"
                role="alert"
                aria-live="polite"
                className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-semibold flex items-center gap-2.5"
              >
                <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" aria-hidden="true" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="space-y-1">
              <label
                htmlFor="admin-email"
                className="text-sm font-semibold text-slate-700 ml-1 block"
              >
                Correo Corporativo
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (loginError) setLoginError(null);
                }}
                placeholder="admin@quhealthy.org"
                aria-required="true"
                aria-invalid={Boolean(loginError)}
                aria-describedby={loginError ? "admin-login-error" : undefined}
                className="w-full h-14 bg-white border border-slate-300 rounded-2xl px-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-800 focus:ring-2 focus:ring-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 transition-all"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="admin-password"
                className="text-sm font-semibold text-slate-700 ml-1 block"
              >
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (loginError) setLoginError(null);
                  }}
                  placeholder="••••••••"
                  aria-required="true"
                  aria-invalid={Boolean(loginError)}
                  aria-describedby={loginError ? "admin-login-error" : undefined}
                  className="w-full h-14 bg-white border border-slate-300 rounded-2xl pl-12 pr-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-800 focus:ring-2 focus:ring-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 transition-all"
                />
                <LockKeyhole aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
              </div>
            </div>

            <Turnstile
              ref={turnstileRef}
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ""}
              onSuccess={(token) => {
                setCaptchaToken(token);
                if (isIntentionalSubmitRef.current) {
                  processLogin(token);
                }
              }}
              onExpire={() => {
                setCaptchaToken("");
              }}
              onError={(errorCode) => {
                console.error("Turnstile error code:", errorCode);
                const turnstileMsg = "Error al validar la seguridad. Por favor, intenta de nuevo.";
                setLoginError(turnstileMsg);
                toast.error(turnstileMsg);
                setIsLoading(false);
                isIntentionalSubmitRef.current = false;
                turnstileRef.current?.reset();
              }}
              options={{
                theme: "auto",
                size: "invisible",
                execution: "execute",
                action: "admin-login",
              }}
            />

            <button
              type="submit"
              disabled={isLoading || !email || !password}
              aria-label={isLoading ? "Iniciando sesión..." : "Ingresar al Dashboard"}
              aria-busy={isLoading}
              className="w-full h-14 bg-slate-900 hover:bg-slate-800 text-white rounded-full font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:hover:bg-slate-900 shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
            >
              {isLoading ? (
                <>
                  <Loader2 aria-hidden="true" className="w-5 h-5 animate-spin" />
                  <span className="sr-only">Iniciando sesión...</span>
                </>
              ) : (
                <>
                  <span>Ingresar al Dashboard</span>
                  <ArrowRight aria-hidden="true" className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-slate-500 text-xs mt-8">
          &copy; {new Date().getFullYear()} QuHealthy Inc. Todos los derechos
          reservados.
        </p>
      </div>
    </div>
  );
}

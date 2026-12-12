"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import PhoneInput, { getCountryCallingCode } from "react-phone-number-input";
import type { Country } from "react-phone-number-input";
import "react-phone-number-input/style.css";

type AuthMode = "login" | "register";

type AuthFormProps = {
  mode: AuthMode;
};

type FormState = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phoneNumber: string;
};

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [supabase] = useState<SupabaseClient | null>(() => {
    if (typeof window === "undefined") {
      return null;
    }

    return createBrowserSupabaseClient();
  });
  const [form, setForm] = useState<FormState>({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
  });
  const [selectedCountry, setSelectedCountry] = useState<Country>("US");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);

  const isLogin = mode === "login";

  async function handleGoogleSignIn() {
    if (!supabase) return;
    setError(null);
    setLoading(true);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback`,
        queryParams: { access_type: "offline", prompt: "consent" },
      },
    });
    if (oauthError) {
      setError(oauthError.message);
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    if (!supabase) {
      setError("Supabase client is still loading. Please try again.");
      return;
    }

    if (!form.email) {
      setError("Please enter your email address first.");
      return;
    }

    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        form.email,
        {
          redirectTo: `${window.location.origin}/reset-password`,
        }
      );

      if (resetError) {
        throw resetError;
      }

      setResetEmailSent(true);
      setMessage(
        "Password reset email sent! Check your inbox for instructions."
      );
    } catch (caughtError) {
      const nextError =
        caughtError instanceof Error
          ? caughtError.message
          : "Failed to send reset email. Please try again.";
      setError(nextError);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setError("Supabase client is still loading. Please try again.");
      return;
    }

    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (isLogin) {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: form.email,
          password: form.password,
        });

        if (signInError) {
          throw signInError;
        }

        // Check if user is approved
        const { data: profile, error: profileError } = await supabase
          .from("user_profiles")
          .select("is_approved, email")
          .eq("id", data.user.id)
          .maybeSingle();

        if (profileError) {
          console.error("Error fetching profile:", profileError);
        }

        // If profile doesn't exist, create it
        if (!profile) {
          console.log("Profile not found, creating one...");
          const { error: insertError } = await supabase
            .from("user_profiles")
            .insert({
              id: data.user.id,
              full_name: data.user.user_metadata?.full_name || "",
              email: data.user.email || "",
              phone_number: data.user.user_metadata?.phone_number || "",
              is_approved: false,
            });

          if (insertError) {
            console.error("Error creating profile:", insertError);
          }
          
          // Profile just created, so not approved yet
          router.replace("/pending-approval");
          router.refresh();
          return;
        }

        // If not approved, redirect to pending approval page
        if (!profile?.is_approved) {
          router.replace("/pending-approval");
          router.refresh();
          return;
        }

        router.replace("/dashboard");
        router.refresh();
        return;
      }

      // Verify passwords match
      if (form.password !== form.confirmPassword) {
        throw new Error("Passwords do not match. Please try again.");
      }

      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: {
            full_name: form.fullName,
            phone_number: form.phoneNumber,
          },
        },
      });

      if (signUpError) {
        throw signUpError;
      }

      // Store additional profile data in user_profiles table
      if (signUpData.user) {
        console.log("Creating user profile for:", signUpData.user.id);
        
        const { data: insertedProfile, error: profileError } = await supabase
          .from("user_profiles")
          .insert({
            id: signUpData.user.id,
            full_name: form.fullName,
            phone_number: form.phoneNumber,
            email: form.email,
            is_approved: false,
          })
          .select()
          .single();

        if (profileError) {
          console.error("Error creating user profile:", profileError);
          // If profile creation fails, show error but don't block registration
          setError(`Account created but profile setup incomplete: ${profileError.message}`);
        } else {
          console.log("Profile created successfully:", insertedProfile);
        }
      }

      setMessage(
        "Account created successfully! Redirecting to approval status page...",
      );
      setForm((current) => ({ ...current, password: "", confirmPassword: "" }));
      
      // Redirect to pending approval page
      setTimeout(() => {
        router.push("/pending-approval");
      }, 1500);
    } catch (caughtError) {
      const nextError =
        caughtError instanceof Error
          ? caughtError.message
          : "Something went wrong. Please try again.";
      setError(nextError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <section className="auth-shell__hero">
        <div className="brand-mark">
          <span className="brand-mark__icon">T</span>
          <div>
            <p className="brand-mark__eyebrow">Trackr</p>
            <h1>Shape your next move.</h1>
          </div>
        </div>
        <p className="auth-shell__copy">
          Bring the old Trackr feel into a cleaner Next.js workspace with live
          Supabase-backed data, a faster dashboard, and room to grow.
        </p>
        <div className="auth-shell__stats">
          <div>
            <strong>6</strong>
            <span>Application states</span>
          </div>
          <div>
            <strong>1</strong>
            <span>Shared data source</span>
          </div>
          <div>
            <strong>∞</strong>
            <span>Future workflows</span>
          </div>
        </div>
      </section>

      <section className="auth-shell__panel">
        <div className="auth-card">
          <p className="auth-card__eyebrow">
            {isLogin ? "Welcome back" : "Create your account"}
          </p>
          <h2>{isLogin ? "Sign in to Trackr" : "Start tracking applications"}</h2>
          <p className="auth-card__subcopy">
            {isLogin
              ? "Use your Supabase auth account to open your dashboard."
              : "Your applications will be stored in Supabase under your account."}
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            {!isLogin ? (
              <>
                <label className="auth-field">
                  <span className="required-field">Full name</span>
                  <input
                    autoComplete="name"
                    className="auth-input"
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        fullName: event.target.value,
                      }))
                    }
                    placeholder="Alex Morgan"
                    required
                    value={form.fullName}
                  />
                </label>

                <label className="auth-field">
                  <span>Phone number</span>
                  <div className="phone-input-wrapper">
                    <PhoneInput
                      className="auth-input phone-input"
                      defaultCountry="US"
                      country={selectedCountry}
                      onCountryChange={(country) => {
                        if (country) setSelectedCountry(country);
                      }}
                      onChange={(value) =>
                        setForm((current) => ({
                          ...current,
                          phoneNumber: value || "",
                        }))
                      }
                      placeholder="Enter phone number"
                      value={form.phoneNumber}
                      international={false}
                    />
                    <span className="country-code-display">
                      +{getCountryCallingCode(selectedCountry)}
                    </span>
                  </div>
                </label>
              </>
            ) : null}

            <label className="auth-field">
              <span className="required-field">Email</span>
              <input
                autoComplete="email"
                className="auth-input"
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    email: event.target.value,
                  }))
                }
                placeholder="you@example.com"
                required
                type="email"
                value={form.email}
              />
            </label>

            <label className="auth-field">
              <span className="required-field">Password</span>
              <input
                autoComplete={isLogin ? "current-password" : "new-password"}
                className="auth-input"
                minLength={8}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    password: event.target.value,
                  }))
                }
                placeholder="At least 8 characters"
                required
                type="password"
                value={form.password}
              />
              {isLogin ? (
                <button
                  type="button"
                  className="forgot-password-link"
                  onClick={handleForgotPassword}
                  disabled={loading || !supabase}
                >
                  Forgot password?
                </button>
              ) : null}
            </label>

            {!isLogin ? (
              <label className="auth-field">
                <span className="required-field">Confirm Password</span>
                <input
                  autoComplete="new-password"
                  className="auth-input"
                  minLength={8}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      confirmPassword: event.target.value,
                    }))
                  }
                  placeholder="Re-enter your password"
                  required
                  type="password"
                  value={form.confirmPassword}
                />
              </label>
            ) : null}

            {error ? <div className="auth-banner auth-banner--error">{error}</div> : null}
            {message ? (
              <div className="auth-banner auth-banner--success">{message}</div>
            ) : null}

            <button
              className="primary-button auth-submit"
              disabled={loading || !supabase}
              type="submit"
            >
              {loading
                ? "Working..."
                : !supabase
                  ? "Preparing..."
                  : isLogin
                  ? "Sign in"
                  : "Create account"}
            </button>
          </form>

          <div className="auth-divider">
            <span>or continue with</span>
          </div>

          <button
            type="button"
            className="google-button"
            onClick={handleGoogleSignIn}
            disabled={loading || !supabase}
          >
            <svg width="18" height="18" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M47.532 24.552c0-1.636-.132-3.196-.388-4.692H24.48v8.978h12.985c-.572 2.952-2.24 5.452-4.74 7.136v5.916h7.656c4.48-4.128 7.152-10.208 7.152-17.338z" fill="#4285F4"/>
              <path d="M24.48 48c6.48 0 11.916-2.148 15.888-5.812l-7.656-5.916c-2.148 1.44-4.896 2.292-8.232 2.292-6.336 0-11.7-4.276-13.62-10.02H3.084v6.108C7.044 42.816 15.18 48 24.48 48z" fill="#34A853"/>
              <path d="M10.86 28.544A14.44 14.44 0 0 1 10.02 24c0-1.584.276-3.12.84-4.544v-6.108H3.084A23.956 23.956 0 0 0 .48 24c0 3.864.924 7.524 2.604 10.652l7.776-6.108z" fill="#FBBC05"/>
              <path d="M24.48 9.552c3.564 0 6.756 1.224 9.276 3.636l6.924-6.924C36.396 2.4 30.96 0 24.48 0 15.18 0 7.044 5.184 3.084 13.348l7.776 6.108c1.92-5.744 7.284-9.904 13.62-9.904z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          <p className="auth-card__switch">
            {isLogin ? "Need an account?" : "Already have an account?"}{" "}
            <Link href={isLogin ? "/register" : "/login"}>
              {isLogin ? "Register" : "Sign in"}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}

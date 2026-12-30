import { useEffect, useState, type FormEvent } from "react";
import {
  User,
  Mail,
  Shield,
  CalendarDays,
  Save,
  LockKeyhole,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { PageContainer } from "../components/ui/PageContainer";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import type { User as UserType } from "../context/AuthContext";

export function SettingsPage() {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState<UserType | null>(user);
  const [name, setName] = useState(user?.name ?? "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [profileLoading, setProfileLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Load the latest profile from the backend.
  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const response = await api.get<UserType>("/auth/me");

        if (active) {
          setProfile(response);
          setName(response.name);
          updateUser(response);
        }
      } catch (error) {
        if (active) {
          setProfileError(
            error instanceof Error
              ? error.message
              : "Unable to load profile."
          );
        }
      } finally {
        if (active) {
          setProfileLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [updateUser]);

  const handleProfileUpdate = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setProfileError("");
    setProfileMessage("");

    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
      setProfileError("Name must contain at least 2 characters.");
      return;
    }

    setSavingProfile(true);

    try {
      const response = await api.put<UserType>("/auth/me", {
        name: trimmedName,
      });

      setProfile(response);
      setName(response.name);
      updateUser(response);

      setProfileMessage("Profile updated successfully.");
    } catch (error) {
      setProfileError(
        error instanceof Error
          ? error.message
          : "Unable to update profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setPasswordError("");
    setPasswordMessage("");

    if (newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setChangingPassword(true);

    try {
      const response = await api.post<{ message: string }>(
        "/auth/change-password",
        {
          current_password: currentPassword,
          new_password: newPassword,
        }
      );

      setPasswordMessage(response.message);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setPasswordError(
        error instanceof Error
          ? error.message
          : "Unable to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const initials = (profile?.name || "User")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const accountDate = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString(
        undefined,
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        }
      )
    : "Unavailable";

  if (profileLoading) {
    return (
      <PageContainer>
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2
            className="animate-spin text-accent-strong"
            size={28}
          />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-ink">
          Profile & Settings
        </h1>

        <p className="mt-2 text-sm text-ink-muted">
          Manage your account information and security preferences.
        </p>
      </div>

      {!profile && (
        <div
          role="alert"
          className="mb-6 rounded-md border border-critical bg-critical-muted px-4 py-3 text-sm text-critical"
        >
          Unable to load your profile. {profileError}
        </div>
      )}

      {profile && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* Profile Information */}
          <section className="rounded-lg border border-border bg-surface p-6 lg:col-span-1">
            <h2 className="text-lg font-semibold text-ink">
              My Profile
            </h2>

            <div className="mt-6 flex flex-col items-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-accent-muted text-2xl font-semibold text-accent-strong">
                {initials}
              </div>

              <h3 className="mt-4 text-lg font-semibold text-ink">
                {profile.name}
              </h3>

              <p className="mt-1 text-sm text-ink-muted">
                {profile.email}
              </p>

              <span className="mt-3 rounded-full bg-accent-muted px-3 py-1 text-xs font-medium capitalize text-accent-strong">
                {profile.role}
              </span>
            </div>

            <div className="mt-8 space-y-5 border-t border-border pt-6">

              <div className="flex items-start gap-3">
                <User size={18} className="mt-0.5 text-ink-faint" />
                <div>
                  <p className="text-xs text-ink-muted">
                    Full Name
                  </p>
                  <p className="mt-1 text-sm font-medium text-ink">
                    {profile.name}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail size={18} className="mt-0.5 text-ink-faint" />
                <div>
                  <p className="text-xs text-ink-muted">
                    Email Address
                  </p>
                  <p className="mt-1 break-all text-sm font-medium text-ink">
                    {profile.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Shield size={18} className="mt-0.5 text-ink-faint" />
                <div>
                  <p className="text-xs text-ink-muted">
                    Account Role
                  </p>
                  <p className="mt-1 text-sm font-medium capitalize text-ink">
                    {profile.role}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarDays
                  size={18}
                  className="mt-0.5 text-ink-faint"
                />
                <div>
                  <p className="text-xs text-ink-muted">
                    Member Since
                  </p>
                  <p className="mt-1 text-sm font-medium text-ink">
                    {accountDate}
                  </p>
                </div>
              </div>

            </div>
          </section>

          {/* Account Management */}
          <div className="space-y-6 lg:col-span-2">

            {/* Edit Profile */}
            <section className="rounded-lg border border-border bg-surface p-6">
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-ink">
                  Edit Profile
                </h2>

                <p className="mt-1 text-sm text-ink-muted">
                  Update your personal account information.
                </p>
              </div>

              <form
                onSubmit={handleProfileUpdate}
                className="space-y-5"
              >
                <div>
                  <label
                    htmlFor="profile-name"
                    className="mb-2 block text-sm font-medium text-ink"
                  >
                    Full Name
                  </label>

                  <input
                    id="profile-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="w-full rounded-md border border-border bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-email"
                    className="mb-2 block text-sm font-medium text-ink"
                  >
                    Email Address
                  </label>

                  <input
                    id="profile-email"
                    type="email"
                    disabled
                    value={profile.email}
                    className="w-full cursor-not-allowed rounded-md border border-border bg-surface-hover px-3 py-2.5 text-sm text-ink-muted"
                  />

                  <p className="mt-1 text-xs text-ink-faint">
                    Email address cannot be changed.
                  </p>
                </div>

                {profileError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-md border border-critical bg-critical-muted px-3 py-2 text-sm text-critical"
                  >
                    <AlertCircle size={16} />
                    {profileError}
                  </div>
                )}

                {profileMessage && (
                  <div
                    role="status"
                    className="flex items-center gap-2 rounded-md border border-success bg-success-muted px-3 py-2 text-sm text-success"
                  >
                    <CheckCircle2 size={16} />
                    {profileMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingProfile || !name.trim()}
                  className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingProfile ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}

                  {savingProfile ? "Saving..." : "Save Changes"}
                </button>
              </form>
            </section>

            {/* Change Password */}
            <section className="rounded-lg border border-border bg-surface p-6">
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-ink">
                  Change Password
                </h2>

                <p className="mt-1 text-sm text-ink-muted">
                  Keep your account secure by using a strong password.
                </p>
              </div>

              <form
                onSubmit={handlePasswordChange}
                className="space-y-5"
              >
                <div>
                  <label
                    htmlFor="current-password"
                    className="mb-2 block text-sm font-medium text-ink"
                  >
                    Current Password
                  </label>

                  <input
                    id="current-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    maxLength={128}
                    value={currentPassword}
                    onChange={(event) =>
                      setCurrentPassword(event.target.value)
                    }
                    className="w-full rounded-md border border-border bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label
                    htmlFor="new-password"
                    className="mb-2 block text-sm font-medium text-ink"
                  >
                    New Password
                  </label>

                  <input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    maxLength={128}
                    value={newPassword}
                    onChange={(event) =>
                      setNewPassword(event.target.value)
                    }
                    className="w-full rounded-md border border-border bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
                  />

                  <p className="mt-1 text-xs text-ink-faint">
                    Minimum 8 characters.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="confirm-password"
                    className="mb-2 block text-sm font-medium text-ink"
                  >
                    Confirm New Password
                  </label>

                  <input
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    maxLength={128}
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    className="w-full rounded-md border border-border bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
                  />
                </div>

                {passwordError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-md border border-critical bg-critical-muted px-3 py-2 text-sm text-critical"
                  >
                    <AlertCircle size={16} />
                    {passwordError}
                  </div>
                )}

                {passwordMessage && (
                  <div
                    role="status"
                    className="flex items-center gap-2 rounded-md border border-success bg-success-muted px-3 py-2 text-sm text-success"
                  >
                    <CheckCircle2 size={16} />
                    {passwordMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={changingPassword}
                  className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {changingPassword ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <LockKeyhole size={16} />
                  )}

                  {changingPassword
                    ? "Updating..."
                    : "Update Password"}
                </button>
              </form>
            </section>

          </div>
        </div>
      )}
    </PageContainer>
  );
}
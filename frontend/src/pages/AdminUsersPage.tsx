import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Search,
  Shield,
  UserCheck,
  UserX,
  Users,
  Filter,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { PageContainer } from "../components/ui/PageContainer";
import { ApiRequestError } from "../services/api";
import {
  getAdminUsers,
  updateAdminUserStatus,
  type AdminUser,
  type AdminUserStatistics,
} from "../services/adminApi";
import { useAuth } from "../context/AuthContext";

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(date);
}

function StatCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
        </div>

        <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);

  const [statistics, setStatistics] = useState<AdminUserStatistics>({
    total: 0,
    active: 0,
    inactive: 0,
    administrators: 0,
  });

  const [search, setSearch] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [offset, setOffset] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const limit = 20;

  // Load users and platform-wide statistics.
  const loadUsers = useCallback(async (manual = false) => {
    if (manual) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await getAdminUsers(
        activeSearch,
        limit,
        offset,
        roleFilter,
        statusFilter
      );

      setUsers(response.items);
      setTotal(response.total);
      setStatistics(response.statistics);
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to load users. Check your backend connection."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeSearch, offset, roleFilter, statusFilter]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  // Search.
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setOffset(0);
    setActiveSearch(search.trim());
    setSuccess("");
  };

  // Clear all filters.
  const handleClearFilters = () => {
    setSearch("");
    setActiveSearch("");
    setRoleFilter("");
    setStatusFilter("");
    setOffset(0);
    setSuccess("");
  };

  // Update role filter.
  const handleRoleChange = (value: string) => {
    setRoleFilter(value);
    setOffset(0);
    setSuccess("");
  };

  // Update account-status filter.
  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setOffset(0);
    setSuccess("");
  };

  // Activate or deactivate an account.
  const handleStatusChange = async (selectedUser: AdminUser) => {
    const nextStatus = !selectedUser.is_active;
    const action = nextStatus ? "activate" : "deactivate";

    if (
      !window.confirm(
        `Are you sure you want to ${action} ${selectedUser.name}'s account?`
      )
    ) {
      return;
    }

    setUpdatingId(selectedUser.id);
    setError("");
    setSuccess("");

    try {
      const response = await updateAdminUserStatus(
        selectedUser.id,
        nextStatus
      );

      setSuccess(response.message);

      // Refresh the current page and platform-wide statistics.
      await loadUsers(true);
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to update the user's account status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Pagination values.
  const startRecord = total === 0 ? 0 : offset + 1;
  const endRecord = Math.min(offset + limit, total);
  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <PageContainer>
      <div className="space-y-8">

        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-violet-300">
              <Users size={17} />
              Administration
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-white">
              User Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              View registered users, manage account status, and monitor
              platform access.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadUsers(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-violet-500 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </header>

        {/* PLATFORM STATISTICS */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Users"
            value={statistics.total}
            icon={Users}
          />

          <StatCard
            title="Active Users"
            value={statistics.active}
            icon={UserCheck}
          />

          <StatCard
            title="Inactive Users"
            value={statistics.inactive}
            icon={UserX}
          />

          <StatCard
            title="Administrators"
            value={statistics.administrators}
            icon={Shield}
          />
        </section>

        {/* ERROR MESSAGE */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200"
          >
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* SUCCESS MESSAGE */}
        {success && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200"
          >
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        {/* SEARCH AND FILTERS */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-medium text-slate-300">
            <Filter size={17} className="text-violet-300" />
            Search and Filters
          </div>

          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by user name or email..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-500"
                />
              </div>

              <button
                type="submit"
                className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
              >
                Search
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="role-filter"
                  className="mb-2 block text-xs font-medium text-slate-400"
                >
                  Filter by Role
                </label>

                <select
                  id="role-filter"
                  value={roleFilter}
                  onChange={(event) => handleRoleChange(event.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                >
                  <option value="">All Roles</option>
                  <option value="user">Users</option>
                  <option value="admin">Administrators</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="status-filter"
                  className="mb-2 block text-xs font-medium text-slate-400"
                >
                  Filter by Account Status
                </label>

                <select
                  id="status-filter"
                  value={statusFilter}
                  onChange={(event) =>
                    handleStatusFilterChange(event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                >
                  <option value="">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <p className="text-xs text-slate-500">
                Search and filters can be combined.
              </p>

              <button
                type="button"
                onClick={handleClearFilters}
                className="rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:border-violet-500"
              >
                Clear All Filters
              </button>
            </div>
          </form>
        </section>

        {/* USER TABLE */}
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-800 px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Registered Accounts
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Manage platform users and their account access.
              </p>
            </div>

            <span className="text-sm text-slate-400">
              {total} matching users
            </span>
          </div>

          {loading ? (
            <div className="p-16 text-center">
              <RefreshCw
                size={28}
                className="mx-auto animate-spin text-violet-400"
              />

              <p className="mt-4 text-sm text-slate-400">
                Loading registered users...
              </p>
            </div>
          ) : users.length === 0 ? (
            <div className="p-12 text-center">
              <Users size={32} className="mx-auto text-slate-500" />

              <p className="mt-3 font-medium text-white">
                No users found
              </p>

              <p className="mt-1 text-sm text-slate-400">
                Try changing your search query or filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-4 font-medium">User</th>
                    <th className="px-6 py-4 font-medium">Role</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium">Joined</th>
                    <th className="px-6 py-4 text-right font-medium">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((item) => {
                    const isCurrentUser = item.id === currentUser?.id;
                    const isUpdating = updatingId === item.id;

                    return (
                      <tr
                        key={item.id}
                        className="border-t border-slate-800 transition hover:bg-slate-800/30"
                      >
                        <td className="px-6 py-4">
                          <p className="font-medium text-white">
                            {item.name}

                            {isCurrentUser && (
                              <span className="ml-2 text-xs text-violet-300">
                                (You)
                              </span>
                            )}
                          </p>

                          <p className="mt-1 text-sm text-slate-400">
                            {item.email}
                          </p>

                          <p className="mt-1 text-xs text-slate-600">
                            User ID: {item.id}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                              item.role === "admin"
                                ? "border-violet-500/30 bg-violet-500/10 text-violet-300"
                                : "border-slate-700 bg-slate-800 text-slate-300"
                            }`}
                          >
                            {item.role === "admin" && <Shield size={12} />}
                            {item.role.toUpperCase()}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${
                              item.is_active
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                                : "border-red-500/30 bg-red-500/10 text-red-300"
                            }`}
                          >
                            {item.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-400">
                          {formatDate(item.created_at)}
                        </td>

                        <td className="px-6 py-4 text-right">
                          {isCurrentUser ? (
                            <span className="text-xs text-slate-500">
                              Current account
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void handleStatusChange(item)}
                              disabled={isUpdating}
                              className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                item.is_active
                                  ? "border-red-500/30 text-red-300 hover:bg-red-500/10"
                                  : "border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10"
                              }`}
                            >
                              {isUpdating ? (
                                <RefreshCw
                                  size={14}
                                  className="animate-spin"
                                />
                              ) : item.is_active ? (
                                <UserX size={14} />
                              ) : (
                                <UserCheck size={14} />
                              )}

                              {isUpdating
                                ? "Updating..."
                                : item.is_active
                                  ? "Deactivate"
                                  : "Activate"}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* PAGINATION */}
          {!loading && total > 0 && (
            <div className="flex flex-col justify-between gap-4 border-t border-slate-800 px-6 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-slate-400">
                Showing {startRecord}–{endRecord} of {total} users
                <span className="ml-2 text-slate-500">
                  (Page {currentPage} of {totalPages})
                </span>
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={offset === 0}
                  onClick={() =>
                    setOffset((previous) => Math.max(0, previous - limit))
                  }
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={offset + limit >= total}
                  onClick={() => setOffset((previous) => previous + limit)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>

        {/* FOOTER NOTE */}
        <p className="text-xs leading-5 text-slate-500">
          Statistics represent the entire platform, independent of active
          search filters and pagination. Your own administrator account
          cannot be deactivated from this page. The backend should also
          protect the last active administrator.
        </p>
      </div>
    </PageContainer>
  );
}
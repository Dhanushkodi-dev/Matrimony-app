import React, { useState, useEffect } from 'react';
import {
  Users,
  ShieldCheck,
  CheckCircle,
  FileText,
  Search,
  RefreshCw,
  UserCheck,
  Ban,
  Heart,
  TrendingUp,
  Clock,
} from 'lucide-react';
import { adminService } from '@/features/admin/api/adminService';
import { AdminStatCard } from '@/features/admin';

export const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'stats' | 'pending' | 'users' | 'reports' | 'audits'>('stats');
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Pending profiles
  const [pendingProfiles, setPendingProfiles] = useState<any[]>([]);
  const [pendingLoading, setPendingLoading] = useState(false);

  // Users list
  const [users, setUsers] = useState<any[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('');
  const [usersLoading, setUsersLoading] = useState(false);

  // Reports
  const [reports, setReports] = useState<any[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);

  // Audit logs
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [auditsLoading, setAuditsLoading] = useState(false);

  // Load stats
  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await adminService.getStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load admin stats', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  // Load tab-specific data
  useEffect(() => {
    if (activeTab === 'pending') {
      setPendingLoading(true);
      adminService
        .getPendingProfiles()
        .then((res) => setPendingProfiles(res?.profiles || []))
        .finally(() => setPendingLoading(false));
    } else if (activeTab === 'users') {
      setUsersLoading(true);
      adminService
        .getUsers({ search: userSearch, status: userStatusFilter })
        .then((res) => setUsers(res?.users || []))
        .finally(() => setUsersLoading(false));
    } else if (activeTab === 'reports') {
      setReportsLoading(true);
      adminService
        .getReports()
        .then((res) => setReports(res?.reports || []))
        .finally(() => setReportsLoading(false));
    } else if (activeTab === 'audits') {
      setAuditsLoading(true);
      adminService
        .getAuditLogs()
        .then((res) => setAuditLogs(res?.logs || []))
        .finally(() => setAuditsLoading(false));
    }
  }, [activeTab, userSearch, userStatusFilter]);

  // Profile moderation actions
  const handleReviewProfile = async (
    profileId: string,
    action: 'approve' | 'reject',
    notes?: string,
  ) => {
    try {
      await adminService.reviewProfile(profileId, action, notes);
      setPendingProfiles((prev) => prev.filter((p) => p._id !== profileId));
      loadStats();
    } catch (err) {
      console.error('Failed to review profile', err);
    }
  };

  // User status toggle
  const handleToggleUserBlock = async (userId: string, currentBlocked: boolean) => {
    try {
      await adminService.updateUserStatus(userId, { isBlocked: !currentBlocked });
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, isBlocked: !currentBlocked } : u)),
      );
      loadStats();
    } catch (err) {
      console.error('Failed to toggle user status', err);
    }
  };

  // Report resolution
  const handleResolveReport = async (reportId: string, actionOnUser: 'none' | 'block') => {
    try {
      await adminService.resolveReport(reportId, {
        status: 'resolved',
        actionOnUser,
        adminNotes: `Resolved by admin with action: ${actionOnUser}`,
      });
      setReports((prev) =>
        prev.map((r) => (r._id === reportId ? { ...r, status: 'resolved' } : r)),
      );
      loadStats();
    } catch (err) {
      console.error('Failed to resolve report', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-900 text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-4 h-4 text-red-700" />
            Security & Administration Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Matrimony Admin Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Supervise profiles, verify community matrimonial submissions, moderate reports, and maintain audit logs.
          </p>
        </div>

        <span className="text-xs bg-emerald-100 text-emerald-800 font-semibold px-3.5 py-1.5 rounded-full flex items-center gap-2 self-start sm:self-auto">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          System Operational
        </span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-2">
        <button
          onClick={() => setActiveTab('stats')}
          className={`px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors border-b-2 ${
            activeTab === 'stats'
              ? 'border-red-800 text-red-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Overview & Metrics
        </button>
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors border-b-2 flex items-center gap-1.5 ${
            activeTab === 'pending'
              ? 'border-red-800 text-red-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Pending Approvals
          {stats?.pendingProfiles > 0 && (
            <span className="w-5 h-5 rounded-full bg-red-800 text-white text-[10px] flex items-center justify-center font-bold">
              {stats.pendingProfiles}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors border-b-2 ${
            activeTab === 'users'
              ? 'border-red-800 text-red-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          User Management
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors border-b-2 flex items-center gap-1.5 ${
            activeTab === 'reports'
              ? 'border-red-800 text-red-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Reports & Safety
          {stats?.pendingReports > 0 && (
            <span className="w-5 h-5 rounded-full bg-amber-600 text-white text-[10px] flex items-center justify-center font-bold">
              {stats.pendingReports}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('audits')}
          className={`px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors border-b-2 ${
            activeTab === 'audits'
              ? 'border-red-800 text-red-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Audit Logs
        </button>
      </div>

      {/* Tab 1: Overview & Metrics */}
      {activeTab === 'stats' && (
        <div className="space-y-6">
          {loading ? (
            <div className="flex justify-center py-20">
              <RefreshCw className="w-8 h-8 animate-spin text-red-800" />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              <div className="bg-white p-5 rounded-2xl border border-amber-100 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Total Users</span>
                  <Users className="w-4 h-4 text-slate-400" />
                </div>
                <div className="text-2xl font-black text-slate-900 mt-2">{stats?.totalUsers ?? 0}</div>
                <div className="text-[11px] text-emerald-600 font-medium mt-1">
                  +{stats?.newUsers ?? 0} new this month
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-amber-100 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Pending Approvals</span>
                  <Clock className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-2xl font-black text-amber-700 mt-2">
                  {stats?.pendingProfiles ?? 0}
                </div>
                <div className="text-[11px] text-slate-400 font-medium mt-1">Requires review</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-amber-100 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Approved Profiles</span>
                  <UserCheck className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="text-2xl font-black text-emerald-700 mt-2">
                  {stats?.approvedProfiles ?? 0}
                </div>
                <div className="text-[11px] text-slate-400 font-medium mt-1">Live in search</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-amber-100 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Accepted Matches</span>
                  <Heart className="w-4 h-4 text-red-500" />
                </div>
                <div className="text-2xl font-black text-red-800 mt-2">
                  {stats?.acceptedInterests ?? 0}
                </div>
                <div className="text-[11px] text-slate-400 font-medium mt-1">
                  of {stats?.totalInterests ?? 0} interests sent
                </div>
              </div>
            </div>
          )}

          <div className="bg-amber-50/60 rounded-2xl p-6 border border-amber-200/80">
            <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-amber-800" /> Moderation Guidelines & Rule Enforcement
            </h3>
            <ul className="text-xs text-slate-600 space-y-1 list-disc pl-5 mt-2">
              <li>Unapproved profiles remain hidden from public search until verified.</li>
              <li>Blocked accounts cannot search, initiate chats, or express matrimonial interest.</li>
              <li>All admin actions (approval, rejection, suspension) are recorded in the tamper-evident audit log.</li>
            </ul>
          </div>
        </div>
      )}

      {/* Tab 2: Pending Approvals */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          {pendingLoading ? (
            <div className="flex justify-center py-20">
              <RefreshCw className="w-8 h-8 animate-spin text-red-800" />
            </div>
          ) : pendingProfiles.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-amber-100 shadow-xs">
              <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">All profiles verified</h3>
              <p className="text-xs text-slate-500 mt-1">
                There are currently no matrimonial profiles pending moderation.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingProfiles.map((p) => {
                const photo =
                  p.photos && p.photos.length > 0
                    ? p.photos[0]
                    : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100';

                return (
                  <div
                    key={p._id}
                    className="bg-white rounded-2xl p-5 border border-amber-100 shadow-xs flex flex-col justify-between"
                  >
                    <div className="flex gap-4">
                      <img
                        src={photo}
                        alt={p.fullName}
                        className="w-16 h-16 rounded-xl object-cover border border-amber-200 shrink-0"
                      />
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900 truncate">{p.fullName}</h3>
                          <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold">
                            PENDING
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {p.gender} • {p.caste || 'Maravar'} ({p.subCaste || 'Kilai'})
                        </p>
                        <p className="text-xs text-slate-600">
                          {p.occupation || 'Professional'} • {p.city || 'Tamil Nadu'}
                        </p>
                        <p className="text-[11px] text-slate-400 line-clamp-2 italic">
                          "{p.aboutMe || 'Profile submitted for review.'}"
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleReviewProfile(p._id, 'reject', 'Details need verification')}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition"
                      >
                        Reject / Request Changes
                      </button>
                      <button
                        onClick={() => handleReviewProfile(p._id, 'approve')}
                        className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs transition flex items-center gap-1"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Approve Profile
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: User Management */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-xs flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search by phone number or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-red-600"
              />
            </div>
            <select
              value={userStatusFilter}
              onChange={(e) => setUserStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700"
            >
              <option value="">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="blocked">Blocked Only</option>
            </select>
          </div>

          {usersLoading ? (
            <div className="flex justify-center py-20">
              <RefreshCw className="w-8 h-8 animate-spin text-red-800" />
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-amber-100 shadow-xs overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                  <tr>
                    <th className="p-3.5">User / Phone</th>
                    <th className="p-3.5">Profile Name</th>
                    <th className="p-3.5">Role</th>
                    <th className="p-3.5">Verification</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/60 transition">
                      <td className="p-3.5 font-medium text-slate-900">
                        {u.phone}
                        {u.email && <div className="text-[11px] text-slate-400">{u.email}</div>}
                      </td>
                      <td className="p-3.5 text-slate-700">
                        {u.profile?.fullName || (
                          <span className="text-slate-400 italic">No profile</span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3.5">
                        {u.profile?.isApproved ? (
                          <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-semibold text-[11px]">
                            Approved
                          </span>
                        ) : (
                          <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-semibold text-[11px]">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="p-3.5">
                        {u.isBlocked ? (
                          <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded font-semibold text-[11px]">
                            Blocked
                          </span>
                        ) : (
                          <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-semibold text-[11px]">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => handleToggleUserBlock(u.id, u.isBlocked)}
                          className={`px-3 py-1 rounded text-xs font-semibold transition ${
                            u.isBlocked
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                          }`}
                        >
                          {u.isBlocked ? 'Unblock' : 'Block'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Reports */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          {reportsLoading ? (
            <div className="flex justify-center py-20">
              <RefreshCw className="w-8 h-8 animate-spin text-red-800" />
            </div>
          ) : reports.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-amber-100 shadow-xs">
              <ShieldCheck className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No reports filed</h3>
              <p className="text-xs text-slate-500 mt-1">Platform community safety is in good standing.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((r) => (
                <div
                  key={r._id}
                  className="bg-white p-4 rounded-2xl border border-amber-100 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-rose-700 uppercase bg-rose-50 px-2 py-0.5 rounded">
                        {r.reason?.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-800 font-medium">"{r.details}"</p>
                    <p className="text-[11px] text-slate-500">
                      Reported User: {r.reportedUserId?.phone || r.reportedUserId}
                    </p>
                  </div>

                  {r.status === 'pending' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleResolveReport(r._id, 'none')}
                        className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-200"
                      >
                        Dismiss
                      </button>
                      <button
                        onClick={() => handleResolveReport(r._id, 'block')}
                        className="px-3 py-1.5 bg-rose-800 text-white text-xs font-semibold rounded-lg hover:bg-rose-900 flex items-center gap-1 shadow-xs"
                      >
                        <Ban className="w-3 h-3" /> Block Violator
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Audit Logs */}
      {activeTab === 'audits' && (
        <div className="space-y-4">
          {auditsLoading ? (
            <div className="flex justify-center py-20">
              <RefreshCw className="w-8 h-8 animate-spin text-red-800" />
            </div>
          ) : auditLogs.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-amber-100 shadow-xs">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No audit logs recorded yet</h3>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-amber-100 shadow-xs overflow-hidden">
              <div className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <div key={log._id} className="p-4 flex items-center justify-between text-xs">
                    <div className="space-y-0.5">
                      <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                        {log.action}
                      </span>
                      <p className="text-slate-600 mt-1">
                        Target {log.targetType}: <span className="font-mono">{log.targetId}</span>
                      </p>
                    </div>
                    <div className="text-right text-slate-400 text-[11px]">
                      <div>{new Date(log.createdAt).toLocaleString()}</div>
                      <div>Admin: {log.adminId?.email || 'Administrator'}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

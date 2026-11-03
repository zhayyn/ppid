import React, { FormEvent, useEffect, useState } from 'react';
import {
  LogIn,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Save,
  Users,
  UserPlus,
  Edit2,
  Trash2,
  X,
  Check,
  AlertCircle,
  Key,
  FileText,
  FileCheck,
  FileX,
  Phone,
  MapPin,
  CheckCircle2,
  ExternalLink,
  Shield,
  User,
  Lock,
  Mail,
  Eye,
  Printer,
  FileDown,
} from 'lucide-react';
import { FormulirCetakModal } from './FormulirCetakModal';
import { downloadFormulirRtf } from '../utils/formulirRtfExport';

type AdminRequest = {
  id: number;
  registration_number: string;
  submitted_at: string;
  estimated_completed_at: string;
  status: string;
  applicant_category?: string;
  full_name: string;
  national_id?: string;
  phone?: string;
  email: string;
  address?: string;
  occupation?: string;
  information_classification?: string;
  information_detail: string;
  purpose?: string;
  access_method?: string;
  delivery_method?: string;
  staff_note: string | null;
  document_id?: number | null;
  document?: {
    id: number;
    token: string;
    original_name: string;
    mime_type: string;
    size: number;
  } | null;
};

type AdminObjection = {
  id: number;
  objection_number: string;
  registration_number: string;
  submitted_at: string;
  applicant_name: string;
  reason: string;
  status: string;
  supervisor_response: string | null;
};

type AppUser = {
  id: number;
  name: string;
  email: string;
  role: 'superadmin' | 'admin' | 'atasan_ppid' | 'petugas';
  is_active: boolean;
  created_at: string;
};

type CurrentAdmin = {
  id: number;
  name: string;
  email: string;
  role: 'superadmin' | 'admin' | 'atasan_ppid' | 'petugas' | string;
  is_superadmin?: boolean;
};

type TabType = 'requests' | 'objections' | 'users';

const STATUSES = [
  'Pendaftaran Diterima',
  'Verifikasi Petugas',
  'Penelusuran Dokumen',
  'Penetapan & Penyiapan',
  'Siap Diambil / Terkirim',
  'Ditolak (Dikecualikan)',
];

const OBJECTION_STATUSES = [
  'Diajukan ke Atasan PPID',
  'Sedang Ditinjau Atasan PPID',
  'Tanggapan Diterbitkan',
];

const tokenKey = 'ppid_admin_token';
const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

async function apiRequest(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem(tokenKey);
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || 'Permintaan ke server gagal.');
  }
  return payload;
}

export const AdminPortal: React.FC = () => {
  const [token, setToken] = useState(() => localStorage.getItem(tokenKey) || '');
  const [currentAdmin, setCurrentAdmin] = useState<CurrentAdmin | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('requests');

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ssoLoading, setSsoLoading] = useState(false);

  // Data states
  const [requests, setRequests] = useState<AdminRequest[]>([]);
  const [objections, setObjections] = useState<AdminObjection[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);

  // UI status
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // User management modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [addName, setAddName] = useState('');
  const [addEmail, setAddEmail] = useState('');
  const [addPassword, setAddPassword] = useState('');
  const [addRole, setAddRole] = useState<'superadmin' | 'admin' | 'atasan_ppid' | 'petugas'>('petugas');
  const [addActive, setAddActive] = useState(true);

  const [editingUser, setEditingUser] = useState<AppUser | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editRole, setEditRole] = useState<'superadmin' | 'admin' | 'atasan_ppid' | 'petugas'>('petugas');
  const [editActive, setEditActive] = useState(true);

  const [deletingUser, setDeletingUser] = useState<AppUser | null>(null);
  const [printingRequest, setPrintingRequest] = useState<AdminRequest | null>(null);
  const [editingRequest, setEditingRequest] = useState<AdminRequest | null>(null);
  const [deletingRequest, setDeletingRequest] = useState<AdminRequest | null>(null);
  const [deletingObjection, setDeletingObjection] = useState<AdminObjection | null>(null);

  const isSuperAdmin = Boolean(
    currentAdmin &&
      (currentAdmin.role === 'superadmin' ||
        currentAdmin.is_superadmin ||
        currentAdmin.email?.toLowerCase() === 'dbprakom@gmail.com')
  );
  const isAdminOrSuper = Boolean(
    currentAdmin && (isSuperAdmin || currentAdmin.role === 'admin')
  );

  // Check for SSO callback query params on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const ssoToken = params.get('sso_token');
    const ssoError = params.get('sso_error');

    if (ssoToken) {
      localStorage.setItem(tokenKey, ssoToken);
      setToken(ssoToken);
      setSuccessMsg('Berhasil masuk melalui Single Sign-On (SSO) Lawangsewu.');
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (ssoError) {
      setError(decodeURIComponent(ssoError));
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Fetch current user and portal data
  const loadPortalData = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch authenticated user profile
      const meResult = await apiRequest(`${apiBase}/auth/me`);
      const me: CurrentAdmin = meResult.admin;
      setCurrentAdmin(me);

      // Fetch requests and objections
      const [requestResult, objectionResult] = await Promise.all([
        apiRequest(`${apiBase}/a3n/requests`),
        apiRequest(`${apiBase}/a3n/objections`),
      ]);
      setRequests(requestResult.data || []);
      setObjections(objectionResult.data || []);

      // If user is admin or superadmin, fetch user management list
      if (me.role === 'admin' || me.role === 'superadmin' || me.is_superadmin || me.email?.toLowerCase() === 'dbprakom@gmail.com') {
        const userResult = await apiRequest(`${apiBase}/a3n/users`);
        setUsers(userResult.data || []);
      }
    } catch (loadError) {
      const msg = loadError instanceof Error ? loadError.message : 'Data gagal dimuat.';
      setError(msg);
      if (msg.toLowerCase().includes('sesi') || msg.toLowerCase().includes('unauthenticated')) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadPortalData();
    }
  }, [token]);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const result = await apiRequest(`${apiBase}/auth/login`, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem(tokenKey, result.token);
      setToken(result.token);
      setCurrentAdmin(result.admin || null);
      setPassword('');
      setSuccessMsg(`Selamat datang kembali, ${result.admin?.name || 'Petugas'}.`);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Login gagal.');
    } finally {
      setLoading(false);
    }
  };

  const handleSsoLogin = async () => {
    setSsoLoading(true);
    setError('');
    try {
      const result = await apiRequest(`${apiBase}/auth/sso/redirect`);
      if (result.enabled && result.redirect_url) {
        window.location.href = result.redirect_url;
      } else {
        setError(result.message || 'SSO Lawangsewu belum diaktifkan oleh administrator.');
      }
    } catch (ssoErr) {
      setError(
        ssoErr instanceof Error
          ? ssoErr.message
          : 'Gagal terhubung ke SSO Lawangsewu. Pastikan konfigurasi SSO di .env telah diatur.'
      );
    } finally {
      setSsoLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiRequest(`${apiBase}/auth/logout`, { method: 'POST' });
    } catch {
      // Sesi lokal tetap dihapus
    }
    localStorage.removeItem(tokenKey);
    setToken('');
    setCurrentAdmin(null);
    setRequests([]);
    setObjections([]);
    setUsers([]);
    setActiveTab('requests');
  };

  const [downloadingDocId, setDownloadingDocId] = useState<number | null>(null);

  const handleViewDocument = async (request: AdminRequest) => {
    if (!request.document_id) return;
    setDownloadingDocId(request.id);
    setError('');
    try {
      const res = await fetch(`${apiBase}/a3n/requests/${request.id}/document`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: '*/*',
        },
      });
      if (!res.ok) {
        throw new Error('Gagal mengunduh atau membuka berkas identitas pemohon.');
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal membuka berkas dokumen.';
      setError(msg);
    } finally {
      setDownloadingDocId(null);
    }
  };

  const updateRequest = async (request: AdminRequest) => {
    setLoading(true);
    setError('');
    try {
      await apiRequest(`${apiBase}/a3n/requests/${request.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          id: request.id,
          status: request.status,
          staff_note: request.staff_note || '',
        }),
      });
      setSuccessMsg(`Status permohonan ${request.registration_number} berhasil diperbarui.`);
      await loadPortalData();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Perubahan permohonan gagal disimpan.');
      setLoading(false);
    }
  };

  const updateObjection = async (objection: AdminObjection) => {
    setLoading(true);
    setError('');
    try {
      await apiRequest(`${apiBase}/a3n/objections/${objection.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          id: objection.id,
          status: objection.status,
          supervisor_response: objection.supervisor_response || '',
        }),
      });
      setSuccessMsg(`Tanggapan keberatan ${objection.objection_number} berhasil disimpan.`);
      await loadPortalData();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Keberatan gagal disimpan.');
      setLoading(false);
    }
  };

  // User Management Actions
  const handleCreateUser = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await apiRequest(`${apiBase}/a3n/users`, {
        method: 'POST',
        body: JSON.stringify({
          name: addName,
          email: addEmail,
          password: addPassword,
          role: addRole,
          is_active: addActive,
        }),
      });
      setShowAddModal(false);
      setAddName('');
      setAddEmail('');
      setAddPassword('');
      setAddRole('petugas');
      setAddActive(true);
      setSuccessMsg('Pengguna baru berhasil ditambahkan.');
      await loadPortalData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambahkan pengguna.');
      setLoading(false);
    }
  };

  const openEditUser = (user: AppUser) => {
    setEditingUser(user);
    setEditName(user.name);
    setEditEmail(user.email);
    setEditPassword('');
    setEditRole(user.role);
    setEditActive(user.is_active);
  };

  const handleUpdateUser = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setLoading(true);
    setError('');
    try {
      const payload: Record<string, unknown> = {
        name: editName,
        email: editEmail,
        role: editRole,
        is_active: editActive,
      };
      if (editPassword.trim()) {
        payload.password = editPassword.trim();
      }
      await apiRequest(`${apiBase}/a3n/users/${editingUser.id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setEditingUser(null);
      setSuccessMsg(`Data pengguna ${editName} berhasil diperbarui.`);
      await loadPortalData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui pengguna.');
      setLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deletingUser) return;
    setLoading(true);
    setError('');
    try {
      await apiRequest(`${apiBase}/a3n/users/${deletingUser.id}`, {
        method: 'DELETE',
      });
      setSuccessMsg(`Pengguna ${deletingUser.name} berhasil dihapus.`);
      setDeletingUser(null);
      await loadPortalData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus pengguna.');
      setLoading(false);
    }
  };

  const handleSaveEditRequest = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingRequest) return;
    setLoading(true);
    setError('');
    try {
      await apiRequest(`${apiBase}/a3n/requests/${editingRequest.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: editingRequest.status,
          staff_note: editingRequest.staff_note || '',
          full_name: editingRequest.full_name,
          national_id: editingRequest.national_id,
          phone: editingRequest.phone,
          email: editingRequest.email,
          address: editingRequest.address,
          occupation: editingRequest.occupation,
          applicant_category: editingRequest.applicant_category,
          information_classification: editingRequest.information_classification,
          information_detail: editingRequest.information_detail,
          purpose: editingRequest.purpose,
          access_method: editingRequest.access_method,
          delivery_method: editingRequest.delivery_method,
        }),
      });
      setSuccessMsg(`Permohonan ${editingRequest.registration_number} berhasil diperbarui.`);
      setEditingRequest(null);
      await loadPortalData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui permohonan.');
      setLoading(false);
    }
  };

  const handleDeleteRequest = async () => {
    if (!deletingRequest) return;
    setLoading(true);
    setError('');
    try {
      await apiRequest(`${apiBase}/a3n/requests/${deletingRequest.id}`, {
        method: 'DELETE',
      });
      setSuccessMsg(`Permohonan ${deletingRequest.registration_number} berhasil dihapus.`);
      setDeletingRequest(null);
      await loadPortalData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus permohonan.');
      setLoading(false);
    }
  };

  const handleDeleteObjection = async () => {
    if (!deletingObjection) return;
    setLoading(true);
    setError('');
    try {
      await apiRequest(`${apiBase}/a3n/objections/${deletingObjection.id}`, {
        method: 'DELETE',
      });
      setSuccessMsg(`Keberatan ${deletingObjection.objection_number} berhasil dihapus.`);
      setDeletingObjection(null);
      await loadPortalData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus keberatan.');
      setLoading(false);
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'superadmin':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
            <Shield className="w-3 h-3 text-amber-600" /> Superadmin
          </span>
        );
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <Shield className="w-3 h-3" /> Administrator
          </span>
        );
      case 'atasan_ppid':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
            <ShieldCheck className="w-3 h-3" /> Atasan PPID
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-sky-800 border border-sky-200">
            <User className="w-3 h-3" /> Petugas Layanan
          </span>
        );
    }
  };

  // Login view
  if (!token) {
    return (
      <main className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-2xl p-8 shadow-2xl border border-slate-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-900 to-emerald-700 text-white flex items-center justify-center shadow-md">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">Portal Admin PPID</h1>
              <p className="text-xs text-slate-500 font-medium">Pengadilan Agama Semarang</p>
            </div>
          </div>

          {error && (
            <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-sm text-rose-800 flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">{error}</div>
              <button onClick={() => setError('')} className="text-rose-400 hover:text-rose-700">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {successMsg && (
            <div className="mb-5 rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Email Petugas
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  required
                  type="email"
                  value={email}
                  placeholder="admin@pa-semarang.go.id"
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2.5 text-sm focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  required
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2.5 text-sm focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || ssoLoading}
              className="w-full rounded-lg bg-emerald-800 hover:bg-emerald-900 transition-colors px-4 py-3 text-sm font-bold text-white shadow-md disabled:bg-slate-400 flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              {loading ? 'Memeriksa Kredensial...' : 'Masuk Portal PPID'}
            </button>
          </form>

          {/* Opsi SSO Lawangsewu */}
          <div className="relative my-6 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <span className="relative bg-white px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              atau akses terpadu
            </span>
          </div>

          <button
            type="button"
            onClick={handleSsoLogin}
            disabled={loading || ssoLoading}
            className="w-full rounded-lg border-2 border-indigo-100 hover:border-indigo-300 bg-indigo-50/50 hover:bg-indigo-50 transition-all px-4 py-3 text-sm font-bold text-indigo-900 shadow-sm flex items-center justify-center gap-2.5"
          >
            <Shield className="w-4 h-4 text-indigo-600" />
            {ssoLoading ? 'Menghubungkan ke Lawangsewu...' : 'Masuk dengan SSO Lawangsewu'}
            <ExternalLink className="w-3.5 h-3.5 text-indigo-400 ml-auto" />
          </button>
          <p className="mt-3 text-center text-[11px] text-slate-400">
            Aparatur PA Semarang dapat langsung masuk menggunakan akun SSO Lawangsewu terpusat.
          </p>
        </div>
      </main>
    );
  }

  // Dashboard view
  return (
    <main className="min-h-screen bg-slate-100 text-slate-800 px-4 py-8 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Header Card */}
        <header className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-800 to-emerald-600 text-white flex items-center justify-center shadow-md flex-shrink-0">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                  Panel Petugas PPID
                </span>
                {currentAdmin && getRoleBadge(currentAdmin.role)}
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                Pengadilan Agama Semarang
              </h1>
              {currentAdmin && (
                <p className="text-xs text-slate-500 font-medium">
                  Login sebagai: <strong className="text-slate-700">{currentAdmin.name}</strong> ({currentAdmin.email})
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={loadPortalData}
              disabled={loading}
              className="rounded-lg bg-white border border-slate-300 hover:bg-slate-50 transition-colors px-3.5 py-2 text-sm font-semibold text-slate-700 flex items-center gap-1.5 shadow-sm"
              title="Perbarui data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Muat Ulang
            </button>
            <button
              onClick={handleLogout}
              className="rounded-lg bg-rose-700 hover:bg-rose-800 transition-colors px-3.5 py-2 text-sm font-semibold text-white flex items-center gap-1.5 shadow-sm"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </header>

        {/* Status Alerts */}
        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800 flex items-start gap-3 shadow-sm">
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{error}</div>
            <button onClick={() => setError('')} className="text-rose-400 hover:text-rose-700">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {successMsg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800 flex items-center gap-3 shadow-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <div className="flex-1 font-medium">{successMsg}</div>
            <button onClick={() => setSuccessMsg('')} className="text-emerald-500 hover:text-emerald-800">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Tab Navigation */}
        <nav className="flex flex-wrap border-b border-slate-200 gap-2">
          <button
            onClick={() => setActiveTab('requests')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'requests'
                ? 'border-emerald-700 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            Permohonan Informasi
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                activeTab === 'requests'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {requests.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('objections')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'objections'
                ? 'border-rose-700 text-rose-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <AlertCircle className="w-4 h-4" />
            Keberatan Informasi
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                activeTab === 'objections' ? 'bg-rose-100 text-rose-800' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {objections.length}
            </span>
          </button>

          {isAdminOrSuper && (
            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 transition-all ${
                activeTab === 'users'
                  ? 'border-emerald-700 text-emerald-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users className="w-4 h-4" />
              Manajemen Pengguna (CRUD)
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                  activeTab === 'users'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {users.length}
              </span>
            </button>
          )}
        </nav>

        {/* TAB 1: PERMOHONAN INFORMASI */}
        {activeTab === 'requests' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Daftar Permohonan Informasi Masuk ({requests.length})
              </h2>
            </div>
            {requests.map((request) => (
              <article
                key={request.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:border-slate-300 transition-colors"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {request.registration_number}
                      </span>
                      <span className="text-xs text-slate-400">· Diajukan {request.submitted_at}</span>
                      {request.applicant_category && (
                        <span className="text-[11px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                          {request.applicant_category}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mt-2">{request.full_name}</h3>
                    
                    {/* Data Kontak & Identitas Pemohon */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 mt-1">
                      <span>{request.email}</span>
                      {request.phone && (
                        <>
                          <span>·</span>
                          <span className="flex items-center gap-1 text-slate-700 font-medium">
                            <Phone className="w-3.5 h-3.5 text-emerald-600" />
                            {request.phone}
                          </span>
                        </>
                      )}
                      {request.national_id && (
                        <>
                          <span>·</span>
                          <span className="font-mono bg-slate-100 text-slate-800 px-2 py-0.5 rounded border border-slate-200 font-semibold">
                            NIK: {request.national_id}
                          </span>
                        </>
                      )}
                    </div>
                    {request.address && (
                      <p className="text-xs text-slate-500 mt-1.5 flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <span>{request.address}</span>
                      </p>
                    )}

                    {/* Verifikasi Berkas Dokumen Identitas (KTP / Surat Kuasa) */}
                    <div className="mt-3.5 p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          Berkas Dokumen Identitas Pemohon (KTP / Akta):
                        </p>
                        {request.document ? (
                          <p className="text-xs text-slate-600 mt-0.5">
                            Nama File: <strong className="text-slate-800 font-semibold">{request.document.original_name}</strong> ({(request.document.size / 1024).toFixed(1)} KB) · <span className="text-emerald-700 font-medium">Lolos Scan ClamAV</span>
                          </p>
                        ) : (
                          <p className="text-xs text-slate-400 italic mt-0.5 flex items-center gap-1">
                            <FileX className="w-3.5 h-3.5 text-slate-400" />
                            Pemohon tidak melampirkan berkas identitas digital.
                          </p>
                        )}
                      </div>
                      {request.document && (
                        <button
                          type="button"
                          onClick={() => handleViewDocument(request)}
                          disabled={downloadingDocId === request.id}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold shadow-xs transition-colors disabled:bg-slate-400 cursor-pointer"
                          title="Buka dan verifikasi keabsahan KTP/identitas pemohon di tab baru"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{downloadingDocId === request.id ? 'Memuat...' : 'Lihat Dokumen'}</span>
                          <ExternalLink className="w-3 h-3 text-emerald-200 ml-0.5" />
                        </button>
                      )}
                    </div>

                    <div className="mt-3 bg-slate-50 rounded-lg p-3 border border-slate-100">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Rincian Informasi yang Diminta:
                      </p>
                      <p className="text-sm text-slate-800 whitespace-pre-line">
                        {request.information_detail}
                      </p>
                      {request.purpose && (
                        <div className="mt-2 pt-2 border-t border-slate-200/70 text-xs text-slate-600">
                          <span className="font-bold text-slate-700">Tujuan Penggunaan:</span> {request.purpose}
                        </div>
                      )}
                      {(request.access_method || request.delivery_method) && (
                        <div className="mt-2 pt-2 border-t border-slate-200/70 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                          {request.access_method && (
                            <span>
                              <strong className="text-slate-700">Cara Memperoleh:</strong> {request.access_method}
                            </span>
                          )}
                          {request.delivery_method && (
                            <span>
                              <strong className="text-slate-700">Cara Salinan:</strong> {request.delivery_method}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="w-full lg:w-80 space-y-2 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                    <label className="block text-xs font-bold text-slate-700">Status Permohonan</label>
                    <select
                      value={request.status}
                      onChange={(event) =>
                        setRequests((items) =>
                          items.map((item) =>
                            item.id === request.id ? { ...item, status: event.target.value } : item
                          )
                        )
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium focus:ring-1 focus:ring-emerald-600 outline-none"
                    >
                      {STATUSES.map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>

                    <label className="block text-xs font-bold text-slate-700 pt-1">Catatan Petugas</label>
                    <textarea
                      value={request.staff_note || ''}
                      onChange={(event) =>
                        setRequests((items) =>
                          items.map((item) =>
                            item.id === request.id ? { ...item, staff_note: event.target.value } : item
                          )
                        )
                      }
                      placeholder="Masukkan tindak lanjut atau link berkas..."
                      rows={2}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                    />
                    <button
                      onClick={() => updateRequest(request)}
                      disabled={loading}
                      className="w-full rounded-lg bg-emerald-800 hover:bg-emerald-900 transition-colors px-3 py-2 text-sm font-bold text-white disabled:bg-slate-400 flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      Simpan Perubahan
                    </button>
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setPrintingRequest(request)}
                        className="rounded-lg bg-white hover:bg-slate-100 border border-slate-300 transition-colors px-2.5 py-1.5 text-xs font-bold text-slate-800 flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                        title="Cetak A4 atau Simpan PDF Formulir & Disposisi"
                      >
                        <Printer className="w-3.5 h-3.5 text-emerald-700" />
                        Cetak / PDF
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadFormulirRtf(
                            {
                              requestId: request.id,
                              nomorRegistrasi: request.registration_number,
                              tanggalPengajuan: request.submitted_at,
                              estimasiSelesai: request.estimated_completed_at,
                              status: request.status,
                              kategoriPemohon: request.applicant_category,
                              namaLengkap: request.full_name,
                              nik: request.national_id,
                              nomorTelepon: request.phone,
                              email: request.email,
                              alamat: request.address,
                              pekerjaan: request.occupation,
                              klasifikasiInformasi: request.information_classification,
                              rincianInformasi: request.information_detail,
                              tujuanPenggunaan: request.purpose,
                              caraMemperoleh: request.access_method,
                              caraMendapatkanSalinan: request.delivery_method,
                              catatanPetugas: request.staff_note,
                              dokumenIdentitasMeta: request.document,
                            },
                            {
                              petugasName: currentAdmin?.name || 'Petugas PPID',
                              includeDisposisi: true,
                              disposisiTarget: 'PPID Pelaksana Kepaniteraan / Hukum',
                              disposisiCatatan:
                                request.staff_note ||
                                'Mohon dilakukan penelusuran dan penyiapan informasi/dokumen sesuai ketentuan SK KMA 2-144/KMA/SK/VIII/2022.',
                              includeHakPemohon: true,
                              includeLampiranDokumen: Boolean(request.document),
                            }
                          )
                        }
                        className="rounded-lg bg-white hover:bg-blue-50 border border-blue-200 transition-colors px-2.5 py-1.5 text-xs font-bold text-blue-800 flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                        title="Unduh Formulir & Disposisi format Word RTF"
                      >
                        <FileDown className="w-3.5 h-3.5 text-blue-600" />
                        Unduh RTF
                      </button>
                    </div>

                    {isSuperAdmin && (
                      <div className="pt-2 border-t border-slate-200 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingRequest(request)}
                          className="flex-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 transition-colors px-2.5 py-1.5 text-xs font-bold flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                          title="Edit lengkap permohonan (Khusus Superadmin)"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-amber-700" />
                          Edit Data
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingRequest(request)}
                          className="flex-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-900 transition-colors px-2.5 py-1.5 text-xs font-bold flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                          title="Hapus permohonan (Khusus Superadmin)"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-700" />
                          Hapus
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
            {!loading && requests.length === 0 && (
              <div className="rounded-xl bg-white p-12 text-center text-slate-400 border border-slate-200">
                <FileText className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                <p className="font-semibold">Belum ada data permohonan informasi.</p>
              </div>
            )}
          </section>
        )}

        {/* TAB 2: KEBERATAN INFORMASI */}
        {activeTab === 'objections' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Daftar Pengajuan Keberatan Informasi ({objections.length})
              </h2>
            </div>
            {objections.map((objection) => (
              <article
                key={objection.id}
                className="bg-white rounded-xl border border-rose-200 p-5 shadow-sm hover:border-rose-300 transition-colors"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-rose-800 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                        {objection.objection_number}
                      </span>
                      <span className="text-xs text-slate-400">
                        Permohonan #{objection.registration_number} · Diajukan {objection.submitted_at}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mt-2">{objection.applicant_name}</h3>
                    <div className="mt-3 bg-rose-50/50 rounded-lg p-3 border border-rose-100">
                      <p className="text-xs font-bold uppercase tracking-wider text-rose-800 mb-1">
                        Alasan Keberatan:
                      </p>
                      <p className="text-sm text-slate-800 whitespace-pre-line">{objection.reason}</p>
                    </div>
                  </div>
                  <div className="w-full lg:w-80 space-y-2 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                    <label className="block text-xs font-bold text-slate-700">Status Keberatan</label>
                    <select
                      value={objection.status}
                      onChange={(event) =>
                        setObjections((items) =>
                          items.map((item) =>
                            item.id === objection.id ? { ...item, status: event.target.value } : item
                          )
                        )
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium focus:ring-1 focus:ring-rose-600 outline-none"
                    >
                      {OBJECTION_STATUSES.map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>

                    <label className="block text-xs font-bold text-slate-700 pt-1">
                      Tanggapan Atasan PPID
                    </label>
                    <textarea
                      value={objection.supervisor_response || ''}
                      onChange={(event) =>
                        setObjections((items) =>
                          items.map((item) =>
                            item.id === objection.id
                              ? { ...item, supervisor_response: event.target.value }
                              : item
                          )
                        )
                      }
                      placeholder="Masukkan tanggapan tertulis atasan PPID..."
                      rows={2}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:ring-1 focus:ring-rose-600 outline-none"
                    />
                    <button
                      onClick={() => updateObjection(objection)}
                      disabled={loading}
                      className="w-full rounded-lg bg-rose-800 hover:bg-rose-900 transition-colors px-3 py-2 text-sm font-bold text-white disabled:bg-slate-400 flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Save className="w-4 h-4" />
                      Simpan Keberatan
                    </button>
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => setDeletingObjection(objection)}
                        className="w-full rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-900 transition-colors px-2.5 py-1.5 text-xs font-bold flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                        title="Hapus data keberatan (Khusus Superadmin)"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-700" />
                        Hapus Keberatan
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
            {!loading && objections.length === 0 && (
              <div className="rounded-xl bg-white p-12 text-center text-slate-400 border border-slate-200">
                <AlertCircle className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                <p className="font-semibold">Belum ada pengajuan keberatan informasi.</p>
              </div>
            )}
          </section>
        )}

        {/* TAB 3: MANAJEMEN PENGGUNA (CRUD) */}
        {activeTab === 'users' && isAdminOrSuper && (
          <section className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Manajemen Pengguna & Administrator
                  </h2>
                  <p className="text-sm text-slate-500">
                    Kelola akun petugas, atasan PPID, dan administrator portal. Pengguna juga dapat masuk otomatis jika menggunakan SSO Lawangsewu.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="rounded-lg bg-emerald-800 hover:bg-emerald-900 transition-colors px-4 py-2.5 text-sm font-bold text-white flex items-center gap-2 shadow-sm flex-shrink-0"
                >
                  <UserPlus className="w-4 h-4" />
                  Tambah Pengguna Baru
                </button>
              </div>

              {/* Tabel Pengguna */}
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3.5">Nama & Profil</th>
                      <th className="px-4 py-3.5">Email</th>
                      <th className="px-4 py-3.5">Peran / Hak Akses</th>
                      <th className="px-4 py-3.5">Status Akun</th>
                      <th className="px-4 py-3.5">Terdaftar</th>
                      <th className="px-4 py-3.5 text-right">Tindakan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => {
                      const isCurrent = u.id === currentAdmin?.id;
                      return (
                        <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs flex-shrink-0">
                                {u.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <span className="font-bold text-slate-900 block">{u.name}</span>
                                {isCurrent && (
                                  <span className="text-[10px] text-emerald-700 font-semibold">
                                    (Akun Anda yang sedang aktif)
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs text-slate-600">{u.email}</td>
                          <td className="px-4 py-3.5">{getRoleBadge(u.role)}</td>
                          <td className="px-4 py-3.5">
                            {u.is_active ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                <Check className="w-3 h-3" /> Aktif
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                                <X className="w-3 h-3" /> Dinonaktifkan
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-500">
                            {new Date(u.created_at).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => openEditUser(u)}
                                className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                                title="Edit data pengguna"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeletingUser(u)}
                                disabled={isCurrent}
                                className={`p-1.5 rounded-lg transition-colors ${
                                  isCurrent
                                    ? 'text-slate-300 cursor-not-allowed'
                                    : 'text-slate-600 hover:text-rose-700 hover:bg-rose-50'
                                }`}
                                title={isCurrent ? 'Tidak dapat menghapus akun Anda sendiri' : 'Hapus pengguna'}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {users.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                          Belum ada pengguna lain yang terdaftar.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* MODAL: TAMBAH PENGGUNA */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Tambah Pengguna Baru</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Nama Lengkap *
                </label>
                <input
                  required
                  type="text"
                  placeholder="Contoh: Ahmad Fauzi, S.H."
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Alamat Email *
                </label>
                <input
                  required
                  type="email"
                  placeholder="ahmad@pa-semarang.go.id"
                  value={addEmail}
                  onChange={(e) => setAddEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Password (Minimal 8 Karakter) *
                </label>
                <input
                  required
                  type="password"
                  minLength={8}
                  placeholder="••••••••"
                  value={addPassword}
                  onChange={(e) => setAddPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Peran / Hak Akses *
                </label>
                <select
                  value={addRole}
                  onChange={(e) => setAddRole(e.target.value as 'admin' | 'atasan_ppid' | 'petugas')}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                >
                  <option value="petugas">Petugas Layanan (Verifikasi & kelola permohonan)</option>
                  <option value="atasan_ppid">Atasan PPID (Tanggapi keberatan informasi)</option>
                  <option value="admin">Administrator (Hak akses penuh & kelola akun)</option>
                  {isSuperAdmin && (
                    <option value="superadmin">Superadmin (Hak tertinggi: edit/hapus data)</option>
                  )}
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="add-active"
                  checked={addActive}
                  onChange={(e) => setAddActive(e.target.checked)}
                  className="w-4 h-4 text-emerald-700 rounded border-slate-300 focus:ring-emerald-600"
                />
                <label htmlFor="add-active" className="text-sm font-semibold text-slate-700">
                  Akun Langsung Aktif
                </label>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 transition-colors text-sm font-bold text-white shadow-sm disabled:bg-slate-400"
                >
                  {loading ? 'Menyimpan...' : 'Simpan Pengguna'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT PENGGUNA */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <Edit2 className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Edit Pengguna</h3>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Nama Lengkap *
                </label>
                <input
                  required
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Alamat Email *
                </label>
                <input
                  required
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Password Baru (Opsional)
                </label>
                <input
                  type="password"
                  minLength={8}
                  placeholder="Kosongkan jika tidak ingin merubah"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Hanya isi jika ingin mengganti password akun pengguna ini.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Peran / Hak Akses *
                </label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as 'admin' | 'atasan_ppid' | 'petugas')}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                >
                  <option value="petugas">Petugas Layanan (Verifikasi & kelola permohonan)</option>
                  <option value="atasan_ppid">Atasan PPID (Tanggapi keberatan informasi)</option>
                  <option value="admin">Administrator (Hak akses penuh & kelola akun)</option>
                  {isSuperAdmin && (
                    <option value="superadmin">Superadmin (Hak tertinggi: edit/hapus data)</option>
                  )}
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="edit-active"
                  checked={editActive}
                  onChange={(e) => setEditActive(e.target.checked)}
                  className="w-4 h-4 text-emerald-700 rounded border-slate-300 focus:ring-emerald-600"
                />
                <label htmlFor="edit-active" className="text-sm font-semibold text-slate-700">
                  Status Akun Aktif
                </label>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 transition-colors text-sm font-bold text-white shadow-sm disabled:bg-slate-400"
                >
                  {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: KONFIRMASI HAPUS */}
      {deletingUser && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Hapus Akun Pengguna?</h3>
            <p className="text-sm text-slate-600 mt-2">
              Apakah Anda yakin ingin menghapus akun pengguna{' '}
              <strong className="text-slate-900">{deletingUser.name}</strong> ({deletingUser.email})?
            </p>
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5 mt-3">
              Tindakan ini permanen. Sesi aktif pengguna ini akan langsung dicabut dan tidak dapat login kembali.
            </p>

            <div className="flex justify-end gap-2.5 mt-6">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeleteUser}
                disabled={loading}
                className="px-5 py-2.5 rounded-lg bg-rose-700 hover:bg-rose-800 transition-colors text-sm font-bold text-white shadow-sm disabled:bg-slate-400"
              >
                {loading ? 'Menghapus...' : 'Ya, Hapus Pengguna'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CETAK FORMULIR PERMOHONAN & DISPOSISI PPID */}
      {printingRequest && (
        <FormulirCetakModal
          data={{
            requestId: printingRequest.id,
            nomorRegistrasi: printingRequest.registration_number,
            tanggalPengajuan: printingRequest.submitted_at,
            estimasiSelesai: printingRequest.estimated_completed_at,
            status: printingRequest.status,
            kategoriPemohon: printingRequest.applicant_category,
            namaLengkap: printingRequest.full_name,
            nik: printingRequest.national_id,
            nomorTelepon: printingRequest.phone,
            email: printingRequest.email,
            alamat: printingRequest.address,
            pekerjaan: printingRequest.occupation,
            klasifikasiInformasi: printingRequest.information_classification,
            rincianInformasi: printingRequest.information_detail,
            tujuanPenggunaan: printingRequest.purpose,
            caraMemperoleh: printingRequest.access_method,
            caraMendapatkanSalinan: printingRequest.delivery_method,
            catatanPetugas: printingRequest.staff_note,
            dokumenIdentitasMeta: printingRequest.document,
          }}
          defaultPetugasName={currentAdmin?.name || 'Petugas Layanan Informasi PPID'}
          defaultShowDisposisi={true}
          onClose={() => setPrintingRequest(null)}
        />
      )}

      {/* MODAL: EDIT PERMOHONAN INFORMASI (KHUSUS SUPERADMIN) */}
      {editingRequest && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                  <Edit2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Edit Data Permohonan (Superadmin)</h3>
                  <p className="text-xs text-slate-500 font-mono font-semibold">{editingRequest.registration_number}</p>
                </div>
              </div>
              <button
                onClick={() => setEditingRequest(null)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditRequest} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Nama Lengkap Pemohon *
                  </label>
                  <input
                    required
                    type="text"
                    value={editingRequest.full_name}
                    onChange={(e) =>
                      setEditingRequest({ ...editingRequest, full_name: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    NIK / Nomor Identitas *
                  </label>
                  <input
                    required
                    type="text"
                    value={editingRequest.national_id || ''}
                    onChange={(e) =>
                      setEditingRequest({ ...editingRequest, national_id: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={editingRequest.email}
                    onChange={(e) =>
                      setEditingRequest({ ...editingRequest, email: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Nomor Telepon / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={editingRequest.phone || ''}
                    onChange={(e) =>
                      setEditingRequest({ ...editingRequest, phone: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Kategori Pemohon
                  </label>
                  <input
                    type="text"
                    value={editingRequest.applicant_category || ''}
                    onChange={(e) =>
                      setEditingRequest({ ...editingRequest, applicant_category: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Pekerjaan / Instansi
                  </label>
                  <input
                    type="text"
                    value={editingRequest.occupation || ''}
                    onChange={(e) =>
                      setEditingRequest({ ...editingRequest, occupation: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Alamat Lengkap *
                </label>
                <textarea
                  required
                  rows={2}
                  value={editingRequest.address || ''}
                  onChange={(e) =>
                    setEditingRequest({ ...editingRequest, address: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Rincian Informasi yang Diminta *
                </label>
                <textarea
                  required
                  rows={3}
                  value={editingRequest.information_detail}
                  onChange={(e) =>
                    setEditingRequest({ ...editingRequest, information_detail: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Tujuan Penggunaan Informasi *
                </label>
                <textarea
                  required
                  rows={2}
                  value={editingRequest.purpose || ''}
                  onChange={(e) =>
                    setEditingRequest({ ...editingRequest, purpose: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Cara Memperoleh Informasi
                  </label>
                  <input
                    type="text"
                    value={editingRequest.access_method || ''}
                    onChange={(e) =>
                      setEditingRequest({ ...editingRequest, access_method: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Cara Mendapatkan Salinan
                  </label>
                  <input
                    type="text"
                    value={editingRequest.delivery_method || ''}
                    onChange={(e) =>
                      setEditingRequest({ ...editingRequest, delivery_method: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Status Layanan
                  </label>
                  <select
                    value={editingRequest.status}
                    onChange={(e) =>
                      setEditingRequest({ ...editingRequest, status: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Catatan Petugas
                  </label>
                  <input
                    type="text"
                    value={editingRequest.staff_note || ''}
                    onChange={(e) =>
                      setEditingRequest({ ...editingRequest, staff_note: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingRequest(null)}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 transition-colors text-sm font-bold text-white shadow-sm disabled:bg-slate-400 cursor-pointer"
                >
                  {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: KONFIRMASI HAPUS PERMOHONAN (KHUSUS SUPERADMIN) */}
      {deletingRequest && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Hapus Permohonan Informasi?</h3>
            <p className="text-sm text-slate-600 mt-2">
              Apakah Anda yakin ingin menghapus permohonan{' '}
              <strong className="text-slate-900">{deletingRequest.registration_number}</strong> atas nama{' '}
              <strong className="text-slate-900">{deletingRequest.full_name}</strong>?
            </p>
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5 mt-3">
              Tindakan ini permanen. Seluruh riwayat dan berkas terkait permohonan ini akan dihapus dari sistem.
            </p>

            <div className="flex justify-end gap-2.5 mt-6">
              <button
                type="button"
                onClick={() => setDeletingRequest(null)}
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeleteRequest}
                disabled={loading}
                className="px-5 py-2.5 rounded-lg bg-rose-700 hover:bg-rose-800 transition-colors text-sm font-bold text-white shadow-sm disabled:bg-slate-400 cursor-pointer"
              >
                {loading ? 'Menghapus...' : 'Ya, Hapus Permohonan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: KONFIRMASI HAPUS KEBERATAN (KHUSUS SUPERADMIN) */}
      {deletingObjection && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Hapus Keberatan Informasi?</h3>
            <p className="text-sm text-slate-600 mt-2">
              Apakah Anda yakin ingin menghapus pengajuan keberatan{' '}
              <strong className="text-slate-900">{deletingObjection.objection_number}</strong> atas nama{' '}
              <strong className="text-slate-900">{deletingObjection.applicant_name}</strong>?
            </p>
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5 mt-3">
              Tindakan ini permanen dan akan menghapus catatan keberatan ini dari basis data.
            </p>

            <div className="flex justify-end gap-2.5 mt-6">
              <button
                type="button"
                onClick={() => setDeletingObjection(null)}
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeleteObjection}
                disabled={loading}
                className="px-5 py-2.5 rounded-lg bg-rose-700 hover:bg-rose-800 transition-colors text-sm font-bold text-white shadow-sm disabled:bg-slate-400 cursor-pointer"
              >
                {loading ? 'Menghapus...' : 'Ya, Hapus Keberatan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
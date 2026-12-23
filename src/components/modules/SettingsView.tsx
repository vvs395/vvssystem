import React, { useState } from 'react';
import {
  Settings,
  Database,
  Building,
  Calendar,
  Save,
  CheckCircle2,
  RefreshCw,
  FileSpreadsheet,
  AlertCircle,
  HelpCircle,
  ShieldAlert,
  Clock,
  Activity,
} from 'lucide-react';
import { SchoolSettings, AuditLog, DataSyncLog, Language, DateDisplayMode } from '../../types';
import { api } from '../../services/api';

interface SettingsViewProps {
  settings: SchoolSettings;
  auditLogs: AuditLog[];
  syncLogs: DataSyncLog[];
  lang: Language;
  onUpdateSettings: (updates: Partial<SchoolSettings>) => Promise<void>;
  onOpenSheetsGuide: () => void;
  sheetsStatus: {
    isConfigured: boolean;
    spreadsheetId?: string;
    serviceAccountEmail?: string;
  };
  onRefresh: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  auditLogs,
  syncLogs,
  lang,
  onUpdateSettings,
  onOpenSheetsGuide,
  sheetsStatus,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'sheets' | 'audit' | 'synclogs'>('sheets');
  const [formData, setFormData] = useState<SchoolSettings>({ ...settings });
  const [isSaving, setIsSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  // Sheets Action States
  const [isTesting, setIsTesting] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMsg(null);
    try {
      await onUpdateSettings(formData);
      setSaveMsg(lang === 'np' ? 'सेटिङहरू सफलतापूर्वक अद्यावधिक गरियो।' : 'School settings updated successfully.');
      setTimeout(() => setSaveMsg(null), 3000);
    } catch (err: any) {
      console.error('Error updating settings:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setActionFeedback(null);
    try {
      const res = await api.testSheetsConnection();
      setActionFeedback({ success: res.success, message: res.message });
      onRefresh();
    } catch (err: any) {
      setActionFeedback({ success: false, message: err.message || 'Connection test failed.' });
    } finally {
      setIsTesting(false);
    }
  };

  const handleInitSheets = async () => {
    setIsInitializing(true);
    setActionFeedback(null);
    try {
      const res = await api.initWorksheets();
      setActionFeedback({ success: res.success, message: res.message });
      onRefresh();
    } catch (err: any) {
      setActionFeedback({ success: false, message: err.message || 'Failed to initialize sheets.' });
    } finally {
      setIsInitializing(false);
    }
  };

  const handleSyncAll = async () => {
    setIsSyncing(true);
    setActionFeedback(null);
    try {
      const res = await api.syncAllSheets();
      setActionFeedback({ success: res.success, message: res.message });
      onRefresh();
    } catch (err: any) {
      setActionFeedback({ success: false, message: err.message || 'Sync operation failed.' });
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-slate-900 flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-600" />
            {lang === 'np' ? 'विद्यालय सेटिङ्स तथा गुगल सिट्स व्यवस्थापन' : 'School Settings & Google Sheets Hub'}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'np'
              ? 'विद्यालयको आधारभूत विवरण, पात्रो प्राथमिकता, गुगल सिट्स सिंक तथा अडिट लगहरू'
              : 'School credentials, Bikram Sambat preferences, 38+ Google Sheets synchronization, and audit trail'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 text-xs font-semibold overflow-x-auto">
          <button
            onClick={() => setActiveTab('sheets')}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
              activeTab === 'sheets' ? 'bg-white shadow-xs text-emerald-700 font-bold' : 'text-slate-600'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Google Sheets Hub
          </button>
          <button
            onClick={() => setActiveTab('general')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'general' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
            }`}
          >
            School Profile
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1 ${
              activeTab === 'audit' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Audit Logs ({auditLogs.length})
          </button>
          <button
            onClick={() => setActiveTab('synclogs')}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1 ${
              activeTab === 'synclogs' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Sync Logs ({syncLogs.length})
          </button>
        </div>
      </div>

      {/* 1. GOOGLE SHEETS INTEGRATION HUB */}
      {activeTab === 'sheets' && (
        <div className="space-y-6">
          {/* Status Alert Card */}
          <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            sheetsStatus.isConfigured
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}>
            <div className="flex items-start gap-3">
              <div className={`p-2.5 rounded-xl ${sheetsStatus.isConfigured ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                <Database className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm">
                  {sheetsStatus.isConfigured
                    ? 'Google Sheets API Live Integration: Connected'
                    : 'Google Sheets Integration: Local JSON Storage Mode'}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  {sheetsStatus.isConfigured
                    ? `Connected to Spreadsheet ID: ${sheetsStatus.spreadsheetId}. All record changes automatically synchronize with cloud sheets.`
                    : 'Backend is operating securely with local persistent storage (data/db.json). Configure Google service account credentials in .env to mirror all 38+ modules.'}
                </p>
                {settings.lastSyncTime && (
                  <div className="text-[11px] font-mono text-emerald-800 mt-1">
                    Last successful synchronization: {settings.lastSyncTime}
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={onOpenSheetsGuide}
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-bold hover:bg-slate-50 transition shadow-xs flex items-center gap-1.5 shrink-0"
            >
              <HelpCircle className="w-4 h-4 text-indigo-600" />
              Open Setup Guide
            </button>
          </div>

          {/* Action Feedback Banner */}
          {actionFeedback && (
            <div className={`p-4 rounded-xl text-xs font-semibold flex items-center gap-2 border animate-in fade-in ${
              actionFeedback.success
                ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                : 'bg-red-100 border-red-300 text-red-900'
            }`}>
              {actionFeedback.success ? <CheckCircle2 className="w-4 h-4 text-emerald-700" /> : <AlertCircle className="w-4 h-4 text-red-700" />}
              {actionFeedback.message}
            </div>
          )}

          {/* Integration Control Panel */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              Google Sheets Operations &amp; Worksheets Management
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {/* Test Connection */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-slate-800 block">1. Test Connectivity</span>
                <p className="text-[11px] text-slate-500">
                  Verifies backend Google service account authentication and spreadsheet read/write access.
                </p>
                <button
                  onClick={handleTestConnection}
                  disabled={isTesting}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                  {isTesting ? 'Testing...' : 'Test Connection'}
                </button>
              </div>

              {/* Initialize Worksheets */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-slate-800 block">2. Initialize 38+ Worksheets</span>
                <p className="text-[11px] text-slate-500">
                  Creates all required module worksheets (Students, Attendance, Fees, Marks, etc.) with headers.
                </p>
                <button
                  onClick={handleInitSheets}
                  disabled={isInitializing}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Database className="w-3.5 h-3.5" />
                  {isInitializing ? 'Creating Worksheets...' : 'Initialize All Worksheets'}
                </button>
              </div>

              {/* Full Sync */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-slate-800 block">3. Push All Records to Sheets</span>
                <p className="text-[11px] text-slate-500">
                  Pushes all current database records across all modules into their respective worksheets.
                </p>
                <button
                  onClick={handleSyncAll}
                  disabled={isSyncing}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  {isSyncing ? 'Synchronizing...' : 'Sync Full Database'}
                </button>
              </div>
            </div>

            {/* Configured Spreadsheets Meta */}
            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Target Spreadsheet ID</span>
                <span className="font-mono font-semibold text-slate-800 break-all">
                  {sheetsStatus.spreadsheetId || 'Not configured in environment'}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Service Account Principal</span>
                <span className="font-mono font-semibold text-slate-800 break-all">
                  {sheetsStatus.serviceAccountEmail || 'Not configured in environment'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. GENERAL SCHOOL PROFILE */}
      {activeTab === 'general' && (
        <form onSubmit={handleSaveGeneral} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 text-xs">
          {saveMsg && (
            <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              {saveMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">School Name (English) *</label>
              <input
                type="text"
                required
                value={formData.schoolNameEn}
                onChange={(e) => setFormData({ ...formData, schoolNameEn: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">विद्यालयको नाम (नेपालीमा) *</label>
              <input
                type="text"
                required
                value={formData.schoolNameNp}
                onChange={(e) => setFormData({ ...formData, schoolNameNp: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Official School Code</label>
              <input
                type="text"
                value={formData.schoolCode}
                onChange={(e) => setFormData({ ...formData, schoolCode: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Headmaster / Principal Name</label>
              <input
                type="text"
                value={formData.principalName}
                onChange={(e) => setFormData({ ...formData, principalName: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Active Academic Year (BS)</label>
              <input
                type="text"
                value={formData.activeAcademicYear}
                onChange={(e) => setFormData({ ...formData, activeAcademicYear: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Calendar Date Display Mode</label>
              <select
                value={formData.dateDisplayMode}
                onChange={(e: any) => setFormData({ ...formData, dateDisplayMode: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              >
                <option value="both">Nepali (BS) + English (AD) Dual Mode</option>
                <option value="bs">Bikram Sambat (BS) Only</option>
                <option value="ad">Gregorian (AD) Only</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Physical Address</label>
              <input
                type="text"
                value={formData.addressEn}
                onChange={(e) => setFormData({ ...formData, addressEn: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition shadow-sm flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Saving...' : 'Save School Profile'}
            </button>
          </div>
        </form>
      )}

      {/* 3. AUDIT LOGS */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Timestamp (UTC/NPT)</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Module</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Audit Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-2.5 px-4 font-mono text-[11px] text-slate-400">
                      {log.timestamp ? new Date(log.timestamp).toLocaleString() : '-'}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-800">
                      {log.userName}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        {log.module}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-bold text-indigo-700">
                      {log.action}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. SYNC LOGS */}
      {activeTab === 'synclogs' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Sync Type</th>
                  <th className="py-3 px-4">Worksheet / Target</th>
                  <th className="py-3 px-4">Records</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Result Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {syncLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-2.5 px-4 font-mono text-[11px] text-slate-400">
                      {log.timestamp ? new Date(log.timestamp).toLocaleString() : '-'}
                    </td>
                    <td className="py-2.5 px-4 uppercase font-bold text-slate-700">
                      {log.syncType}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-slate-900">
                      {log.sheetName}
                    </td>
                    <td className="py-2.5 px-4 font-mono">{log.recordsCount}</td>
                    <td className="py-2.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                        log.status === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">
                      {log.message}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

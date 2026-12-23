import React, { useState } from 'react';
import { X, CheckCircle2, Copy, ExternalLink, ShieldCheck, Database, KeyRound, AlertCircle, RefreshCw } from 'lucide-react';
import { Language } from '../../types';

interface GoogleSheetsGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang?: Language;
  onTestConnection: () => Promise<void>;
  onInitWorksheets: () => Promise<void>;
  statusInfo?: {
    isConfigured: boolean;
    spreadsheetId?: string;
    serviceAccountEmail?: string;
    requiredWorksheetsCount?: number;
  };
}

export const GoogleSheetsGuideModal: React.FC<GoogleSheetsGuideModalProps> = ({
  isOpen,
  onClose,
  lang = 'en',
  onTestConnection,
  onInitWorksheets,
  statusInfo,
}) => {
  const [copied, setCopied] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [testResult, setTestResult] = useState<{ success?: boolean; message?: string } | null>(null);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      await onTestConnection();
      setTestResult({ success: true, message: 'Google Sheets connection verified successfully!' });
    } catch (e: any) {
      setTestResult({ success: false, message: e.message || 'Connection test failed. Check permissions.' });
    } finally {
      setTesting(false);
    }
  };

  const handleInit = async () => {
    setInitializing(true);
    try {
      await onInitWorksheets();
      setTestResult({ success: true, message: 'All 38+ worksheets with standard headers created in Google Sheets.' });
    } catch (e: any) {
      setTestResult({ success: false, message: e.message || 'Worksheet creation failed.' });
    } finally {
      setInitializing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-xl">
              <Database className="w-6 h-6 text-emerald-200" />
            </div>
            <div>
              <h2 className="text-lg font-bold">
                {lang === 'np' ? 'गुगल सिट्स जडान तथा सिंक निर्देशिका' : 'Google Sheets API Setup & Sync Guide'}
              </h2>
              <p className="text-xs text-emerald-100">
                {lang === 'np'
                  ? 'विद्यालयका ३८+ मोड्युलहरूलाई प्रत्यक्ष गुगल स्प्रेडसिटसँग जोड्नुहोस्'
                  : 'Automated 2-way cloud storage for all 38+ Nepal school management worksheets'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-700">
          {/* Current Status Banner */}
          <div className={`p-4 rounded-xl border flex items-start gap-3 ${
            statusInfo?.isConfigured
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}>
            {statusInfo?.isConfigured ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <h4 className="font-bold text-xs uppercase tracking-wider">
                {statusInfo?.isConfigured ? 'Status: Configured' : 'Status: Local JSON Persistence Mode'}
              </h4>
              <p className="text-xs">
                {statusInfo?.isConfigured
                  ? `Connected to Spreadsheet ID: ${statusInfo.spreadsheetId?.substring(0, 15)}... Auto-sync is active for all school records.`
                  : 'The application is actively running and persisting records into the local database (data/db.json). Follow the 4 steps below to mirror and auto-save all school records directly into your official Google Sheets.'}
              </p>
            </div>
          </div>

          {/* Setup Steps */}
          <div className="space-y-4">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-emerald-600" />
              Step-by-Step Administrator Configuration
            </h3>

            {/* Step 1 */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-xs">
                  Step 1: Create a Google Cloud Service Account
                </span>
                <a
                  href="https://console.cloud.google.com/iam-admin/serviceaccounts"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-semibold"
                >
                  GCP Console <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <p className="text-xs text-slate-600">
                1. Open Google Cloud Console and select or create a project.<br />
                2. Navigate to <strong>APIs &amp; Services &gt; Library</strong> and enable <strong>Google Sheets API</strong> and <strong>Google Drive API</strong>.<br />
                3. Go to <strong>IAM &amp; Admin &gt; Service Accounts</strong>, click <strong>Create Service Account</strong> (e.g. <code>vvs-sheets-sync@...</code>).<br />
                4. Under the <strong>Keys</strong> tab, click <strong>Add Key &gt; Create new key &gt; JSON</strong> and download the key file.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
              <span className="font-bold text-slate-900 text-xs block">
                Step 2: Share Target Google Spreadsheet
              </span>
              <p className="text-xs text-slate-600">
                1. Create a new Google Spreadsheet in your Google Drive (e.g. <em>"Vidyalaya School Database 2081/2082"</em>).<br />
                2. Click the <strong>Share</strong> button in Google Sheets.<br />
                3. Paste the <strong>Service Account Email</strong> (e.g. <code>vvs-sync@my-project.iam.gserviceaccount.com</code>) and grant <strong>Editor</strong> permission.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-xs">
                  Step 3: Configure Environment Variables (.env)
                </span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(
`GOOGLE_SHEETS_SPREADSHEET_ID="your_spreadsheet_id_from_url"
GOOGLE_SERVICE_ACCOUNT_EMAIL="your-service-account@project.iam.gserviceaccount.com"
GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\\n...\\n-----END PRIVATE KEY-----\\n"
APP_TIMEZONE="Asia/Kathmandu"`,
                    'env_block'
                  )}
                  className="text-xs text-emerald-700 bg-emerald-100 hover:bg-emerald-200 px-2 py-1 rounded font-semibold flex items-center gap-1 transition"
                >
                  <Copy className="w-3 h-3" />
                  {copied === 'env_block' ? 'Copied!' : 'Copy Template'}
                </button>
              </div>
              <pre className="bg-slate-900 text-emerald-400 p-2.5 rounded-lg text-xs overflow-x-auto font-mono">
{`GOOGLE_SHEETS_SPREADSHEET_ID="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
GOOGLE_SERVICE_ACCOUNT_EMAIL="school-sync@nepal-school.iam.gserviceaccount.com"
GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\\nMIIEv...\\n-----END PRIVATE KEY-----\\n"`}
              </pre>
              <p className="text-[11px] text-slate-500">
                * Note on Private Keys: Preserve the newline <code>\n</code> characters as single line or multiline block in your server <code>.env</code>.
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-900 text-xs block">
                Step 4: Initialize 38+ Worksheets &amp; Test Live Sync
              </span>
              <p className="text-xs text-slate-600">
                Once credentials are set, clicking <strong>"Initialize 38+ Worksheets"</strong> will automatically build all tabs (Students, Classes, Attendance, FeePayments, Marks, Payroll, Inventory, etc.) with standardized column headers ready for two-way synchronization.
              </p>

              {testResult && (
                <div className={`p-2.5 rounded-lg text-xs font-medium ${
                  testResult.success ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                }`}>
                  {testResult.message}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleTest}
                  disabled={testing}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-sm disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
                  {testing ? 'Testing...' : 'Test Connection'}
                </button>

                <button
                  type="button"
                  onClick={handleInit}
                  disabled={initializing}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-sm disabled:opacity-50"
                >
                  <Database className="w-3.5 h-3.5" />
                  {initializing ? 'Initializing...' : 'Initialize 38+ Worksheets'}
                </button>
              </div>
            </div>
          </div>

          {/* Security & Transaction Notice */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold">Enterprise Architectural Rule:</strong>
              <p className="text-[11px] mt-0.5 text-blue-800">
                Google service account credentials and private keys are strictly loaded and executed on the backend Node.js server. They are never exposed to browser client code. All financial transactions are verified with idempotency keys and logged in the immutable audit log.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-semibold transition"
          >
            {lang === 'np' ? 'बन्द गर्नुहोस्' : 'Close Guide'}
          </button>
        </div>
      </div>
    </div>
  );
};

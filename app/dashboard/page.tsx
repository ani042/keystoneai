/**
 * Dashboard Page
 * Provides bug reporting and feedback functionality
 */

'use client';

import { useState } from 'react';
import BugReportForm from '@/components/BugReportForm';
import Link from 'next/link';

export default function Dashboard() {
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState<string>('');

  const handleBugReportSubmit = async (bugReport: {
    title: string;
    description: string;
    category: string;
    steps: string;
    expected: string;
    actual: string;
    urgency: string;
  }) => {
    try {
      const response = await fetch('/api/bug-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bugReport),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to submit bug report');
      }

      setSubmitStatus('success');
      setSubmitMessage(`Thank you! Your bug report has been submitted successfully (Report ID: ${data.reportId}). Our team will review it shortly.`);

      // Reset status after 7 seconds
      setTimeout(() => {
        setSubmitStatus('idle');
        setSubmitMessage('');
      }, 7000);
    } catch (error) {
      setSubmitStatus('error');
      setSubmitMessage(error instanceof Error ? error.message : 'Failed to submit bug report. Please try again.');

      setTimeout(() => {
        setSubmitStatus('idle');
        setSubmitMessage('');
      }, 5000);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-xl">🛠️</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Keystone AI Dashboard</h1>
                <p className="text-sm text-gray-500">Bug Reports & Feedback</p>
              </div>
            </div>
            <Link
              href="/"
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              ← Back to App
            </Link>
          </div>
        </div>
      </header>

      {/* Status Messages */}
      {submitStatus !== 'idle' && (
        <div className="max-w-3xl mx-auto px-4 pt-6">
          <div className={`border rounded-lg p-4 flex items-start gap-3 ${
            submitStatus === 'success'
              ? 'bg-green-50 border-green-200'
              : 'bg-red-50 border-red-200'
          }`}>
            <span className={`text-xl ${
              submitStatus === 'success' ? 'text-green-500' : 'text-red-500'
            }`}>
              {submitStatus === 'success' ? '✅' : '⚠️'}
            </span>
            <div>
              <p className={`font-semibold ${
                submitStatus === 'success' ? 'text-green-800' : 'text-red-800'
              }`}>
                {submitStatus === 'success' ? 'Success' : 'Error'}
              </p>
              <p className={submitStatus === 'success' ? 'text-green-700' : 'text-red-700'}>
                {submitMessage}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6 md:p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Report a Bug</h2>
            <p className="text-gray-600">
              Help us improve Keystone AI by reporting issues, bugs, or suggesting improvements.
              Please provide as much detail as possible to help us understand and resolve the issue quickly.
            </p>
          </div>

          <BugReportForm onSubmit={handleBugReportSubmit} />
        </div>

        {/* Help Section */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">
            🤝 How to Write a Good Bug Report
          </h3>
          <ul className="space-y-2 text-blue-800 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span><strong>Be specific:</strong> "Button doesn't work" → "Submit button on Plan step doesn't respond when clicked"</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span><strong>Include steps:</strong> List exactly what you did before the issue occurred</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span><strong>Describe expectations:</strong> What did you expect to happen vs. what actually happened?</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span><strong>Check the console:</strong> If you see errors, mention them (F12 → Console tab)</span>
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
}
/**
 * Dashboard Page
 * Simple interface for reporting issues and submitting feedback
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Dashboard() {
  const [ticketForm, setTicketForm] = useState({
    title: '',
    description: '',
    type: 'bug' as 'bug' | 'feature_request' | 'feedback' | 'question',
    reproductionSteps: '',
    expectedBehavior: '',
    actualBehavior: '',
    url: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...ticketForm,
          userAgent: navigator.userAgent,
          url: ticketForm.url || window.location.href,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage({
          type: 'success',
          text: `Ticket submitted successfully! Reference ID: ${data.ticketId}`,
        });
        // Reset form
        setTicketForm({
          title: '',
          description: '',
          type: 'bug',
          reproductionSteps: '',
          expectedBehavior: '',
          actualBehavior: '',
          url: '',
        });
      } else {
        setMessage({
          type: 'error',
          text: data.error + (data.message ? `: ${data.message}` : ''),
        });
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: 'Failed to submit ticket. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-xl">🎯</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Keystone AI Dashboard</h1>
                <p className="text-sm text-gray-500">Issue Reporting & Feedback</p>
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

      {/* Main Content */}
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6 md:p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Report an Issue</h2>
            <p className="text-gray-600">
              Help us improve Keystone AI by reporting bugs, requesting features, or providing feedback.
            </p>
          </div>

          {/* Message Display */}
          {message && (
            <div className={`mb-6 p-4 rounded-lg border ${
              message.type === 'success'
                ? 'bg-green-50 border-green-200 text-green-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Issue Type */}
            <div>
              <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
                Issue Type
              </label>
              <select
                id="type"
                value={ticketForm.type}
                onChange={(e) => setTicketForm({ ...ticketForm, type: e.target.value as any })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="bug">Bug Report</option>
                <option value="feature_request">Feature Request</option>
                <option value="feedback">General Feedback</option>
                <option value="question">Question</option>
              </select>
            </div>

            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                value={ticketForm.title}
                onChange={(e) => setTicketForm({ ...ticketForm, title: e.target.value })}
                placeholder="Brief description of the issue"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                minLength={5}
                maxLength={200}
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="description"
                value={ticketForm.description}
                onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                placeholder="Detailed description of the issue, feature request, or feedback"
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                minLength={10}
                maxLength={2000}
              />
            </div>

            {/* Conditional fields for bug reports */}
            {ticketForm.type === 'bug' && (
              <>
                <div>
                  <label htmlFor="reproductionSteps" className="block text-sm font-medium text-gray-700 mb-2">
                    Steps to Reproduce
                  </label>
                  <textarea
                    id="reproductionSteps"
                    value={ticketForm.reproductionSteps}
                    onChange={(e) => setTicketForm({ ...ticketForm, reproductionSteps: e.target.value })}
                    placeholder="1. Step one&#10;2. Step two&#10;3. Step three"
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="expectedBehavior" className="block text-sm font-medium text-gray-700 mb-2">
                      Expected Behavior
                    </label>
                    <textarea
                      id="expectedBehavior"
                      value={ticketForm.expectedBehavior}
                      onChange={(e) => setTicketForm({ ...ticketForm, expectedBehavior: e.target.value })}
                      placeholder="What should have happened?"
                      rows={2}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label htmlFor="actualBehavior" className="block text-sm font-medium text-gray-700 mb-2">
                      Actual Behavior
                    </label>
                    <textarea
                      id="actualBehavior"
                      value={ticketForm.actualBehavior}
                      onChange={(e) => setTicketForm({ ...ticketForm, actualBehavior: e.target.value })}
                      placeholder="What actually happened?"
                      rows={2}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </>
            )}

            {/* URL */}
            <div>
              <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
                Related URL (optional)
              </label>
              <input
                type="url"
                id="url"
                value={ticketForm.url}
                onChange={(e) => setTicketForm({ ...ticketForm, url: e.target.value })}
                placeholder="https://example.com/page"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Issue'}
              </button>
            </div>
          </form>
        </div>

        {/* Info Section */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">📝 Guidelines</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Provide clear, descriptive titles</li>
            <li>• Include detailed descriptions to help us understand the issue</li>
            <li>• For bugs, include steps to reproduce when possible</li>
            <li>• Test submissions will be automatically rejected</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
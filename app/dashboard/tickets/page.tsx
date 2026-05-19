'use client';

import { useState } from 'react';

interface TicketFormData {
  title: string;
  description: string;
  reproductionSteps?: string;
  priority: 'low' | 'medium' | 'high';
  category: 'bug' | 'feature' | 'improvement';
}

interface ValidationErrors {
  title?: string;
  description?: string;
}

export default function TicketSubmissionPage() {
  const [formData, setFormData] = useState<TicketFormData>({
    title: '',
    description: '',
    reproductionSteps: '',
    priority: 'medium',
    category: 'bug'
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'success' | 'error' | null>(null);

  // Validate meaningful content in input
  const validateInput = (value: string, fieldName: string): string | null => {
    const trimmedValue = value.trim();

    // Check for empty input
    if (!trimmedValue) {
      return `${fieldName} is required`;
    }

    // Check for meaningless input (numbers only, too short, etc.)
    if (trimmedValue.length < 10) {
      return `${fieldName} must be at least 10 characters long and provide meaningful information`;
    }

    // Check if input is just numbers (like '11213')
    if (/^\d+$/.test(trimmedValue)) {
      return `${fieldName} cannot be just numbers. Please provide a clear description of the issue or request`;
    }

    // Check for single words or very simple input
    const wordCount = trimmedValue.split(/\s+/).length;
    if (wordCount < 3) {
      return `${fieldName} must contain at least 3 words to provide sufficient context`;
    }

    return null;
  };

  const handleInputChange = (field: keyof TicketFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    // Clear errors for this field when user starts typing
    if (errors[field as keyof ValidationErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    // Validate form
    const newErrors: ValidationErrors = {};

    const titleError = validateInput(formData.title, 'Title');
    if (titleError) newErrors.title = titleError;

    const descriptionError = validateInput(formData.description, 'Description');
    if (descriptionError) newErrors.description = descriptionError;

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSubmitStatus('success');
        setFormData({
          title: '',
          description: '',
          reproductionSteps: '',
          priority: 'medium',
          category: 'bug'
        });
      } else {
        setSubmitStatus('error');
      }
    } catch (error) {
      console.error('Error submitting ticket:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-xl">🎫</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Support Tickets</h1>
              <p className="text-sm text-gray-500">Submit a bug report or feature request</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6 md:p-8">
          {submitStatus === 'success' && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-green-600">✅</span>
                <p className="text-green-800 font-medium">Ticket submitted successfully!</p>
              </div>
              <p className="text-green-700 text-sm mt-1">Thank you for your detailed report.</p>
            </div>
          )}

          {submitStatus === 'error' && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-red-600">❌</span>
                <p className="text-red-800 font-medium">Failed to submit ticket</p>
              </div>
              <p className="text-red-700 text-sm mt-1">Please try again or contact support.</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title Field */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.title ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Provide a clear, descriptive title of your issue or request"
              />
              {errors.title && (
                <p className="mt-2 text-sm text-red-600">{errors.title}</p>
              )}
            </div>

            {/* Description Field */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                id="description"
                rows={6}
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.description ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Provide a detailed description of the issue or feature request. Include what you expected to happen and what actually happened."
              />
              {errors.description && (
                <p className="mt-2 text-sm text-red-600">{errors.description}</p>
              )}
            </div>

            {/* Reproduction Steps */}
            <div>
              <label htmlFor="reproductionSteps" className="block text-sm font-medium text-gray-700 mb-2">
                Steps to Reproduce (if applicable)
              </label>
              <textarea
                id="reproductionSteps"
                rows={4}
                value={formData.reproductionSteps}
                onChange={(e) => handleInputChange('reproductionSteps', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="1. Go to...\n2. Click on...\n3. See error..."
              />
            </div>

            {/* Priority and Category */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-2">
                  Priority
                </label>
                <select
                  id="priority"
                  value={formData.priority}
                  onChange={(e) => handleInputChange('priority', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => handleInputChange('category', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="bug">Bug Report</option>
                  <option value="feature">Feature Request</option>
                  <option value="improvement">Improvement</option>
                </select>
              </div>
            </div>

            {/* Help Text */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <span className="text-blue-600">💡</span>
                <div>
                  <p className="text-blue-800 font-medium text-sm">Tips for a good ticket:</p>
                  <ul className="text-blue-700 text-sm mt-1 space-y-1">
                    <li>• Be specific and descriptive in your title</li>
                    <li>• Provide detailed context in the description</li>
                    <li>• Include steps to reproduce for bugs</li>
                    <li>• Avoid submitting just numbers or single words</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Ticket'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
/**
 * Bug Report Form Component
 * Provides a comprehensive form for reporting bugs with validation
 * to prevent placeholder text and ensure meaningful submissions
 */

'use client';

import { useState } from 'react';

interface BugReport {
  title: string;
  description: string;
  category: string;
  steps: string;
  expected: string;
  actual: string;
  urgency: string;
}

interface BugReportFormProps {
  onSubmit: (bugReport: BugReport) => Promise<void>;
}

const CATEGORIES = [
  { value: 'ui', label: 'User Interface' },
  { value: 'functionality', label: 'Functionality' },
  { value: 'performance', label: 'Performance' },
  { value: 'data', label: 'Data/Content Issues' },
  { value: 'feature-request', label: 'Feature Request' },
  { value: 'other', label: 'Other' },
];

const URGENCY_LEVELS = [
  { value: 'low', label: 'Low - Minor issue, workaround exists' },
  { value: 'medium', label: 'Medium - Noticeable issue, affects usability' },
  { value: 'high', label: 'High - Major issue, blocks important functionality' },
  { value: 'critical', label: 'Critical - App is broken or unusable' },
];

// Validation functions
const validateTitle = (title: string): string | null => {
  const trimmed = title.trim();
  if (!trimmed) return 'Title is required';
  if (trimmed.length < 5) return 'Title must be at least 5 characters';
  if (trimmed.length > 100) return 'Title must be less than 100 characters';

  // Check for placeholder text patterns
  const placeholderPatterns = [
    /^[a-z]+$/i, // Only letters (like "ewaeadasd")
    /^test+$/i, // Just "test" variations
    /^[^a-z]*$/i, // No letters at all
    /^(asdf|qwer|zxcv|hjkl|uiop)+$/i, // Keyboard mashing
  ];

  for (const pattern of placeholderPatterns) {
    if (pattern.test(trimmed)) {
      return 'Please provide a meaningful title that describes the issue';
    }
  }

  return null;
};

const validateDescription = (description: string): string | null => {
  const trimmed = description.trim();
  if (!trimmed) return 'Description is required';
  if (trimmed.length < 10) return 'Description must be at least 10 characters';

  // Check for placeholder text patterns
  const placeholderPatterns = [
    /^[a-z]+$/i, // Only random letters
    /^test+$/i, // Just "test"
    /^[^a-z]*$/i, // No letters
    /^(asdf|qwer|zxcv|hjkl|uiop)+$/i, // Keyboard mashing
  ];

  for (const pattern of placeholderPatterns) {
    if (pattern.test(trimmed)) {
      return 'Please provide a meaningful description of the issue';
    }
  }

  // Check for very short words (likely nonsense)
  const words = trimmed.split(/\s+/);
  if (words.length === 1 && words[0].length < 5) {
    return 'Please provide a detailed description of the issue';
  }

  return null;
};

const validateSteps = (steps: string): string | null => {
  const trimmed = steps.trim();
  if (!trimmed) return 'Steps to reproduce are required';
  if (trimmed.length < 15) return 'Please provide more detailed steps to reproduce the issue';
  return null;
};

export default function BugReportForm({ onSubmit }: BugReportFormProps) {
  const [formData, setFormData] = useState<BugReport>({
    title: '',
    description: '',
    category: '',
    steps: '',
    expected: '',
    actual: '',
    urgency: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof BugReport, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field: keyof BugReport, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof BugReport, string>> = {};

    // Validate each field
    const titleError = validateTitle(formData.title);
    if (titleError) newErrors.title = titleError;

    const descriptionError = validateDescription(formData.description);
    if (descriptionError) newErrors.description = descriptionError;

    if (!formData.category) newErrors.category = 'Please select a category';

    const stepsError = validateSteps(formData.steps);
    if (stepsError) newErrors.steps = stepsError;

    if (!formData.expected.trim()) newErrors.expected = 'Expected behavior is required';
    if (!formData.actual.trim()) newErrors.actual = 'Actual behavior is required';
    if (!formData.urgency) newErrors.urgency = 'Please select an urgency level';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);

      // Reset form on successful submission
      setFormData({
        title: '',
        description: '',
        category: '',
        steps: '',
        expected: '',
        actual: '',
        urgency: '',
      });
    } catch (error) {
      // Error handling is done by parent component
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
          🎯 Issue Title *
        </label>
        <p className="text-sm text-gray-500 mb-2">
          Brief, descriptive title of the issue or request
        </p>
        <input
          id="title"
          type="text"
          value={formData.title}
          onChange={(e) => handleInputChange('title', e.target.value)}
          placeholder="Example: Submit button doesn't work on the Plan step"
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.title ? 'border-red-300 bg-red-50' : 'border-gray-300'
          }`}
          disabled={isSubmitting}
        />
        {errors.title && (
          <p className="text-sm text-red-600 mt-1">⚠️ {errors.title}</p>
        )}
      </div>

      {/* Category */}
      <div>
        <label htmlFor="category" className="block text-sm font-semibold text-gray-700 mb-2">
          📁 Category *
        </label>
        <select
          id="category"
          value={formData.category}
          onChange={(e) => handleInputChange('category', e.target.value)}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.category ? 'border-red-300 bg-red-50' : 'border-gray-300'
          }`}
          disabled={isSubmitting}
        >
          <option value="">Select a category</option>
          {CATEGORIES.map(category => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>
        {errors.category && (
          <p className="text-sm text-red-600 mt-1">⚠️ {errors.category}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
          📝 Description *
        </label>
        <p className="text-sm text-gray-500 mb-2">
          Detailed description of the issue or request
        </p>
        <textarea
          id="description"
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          placeholder="Please describe the issue in detail. What were you trying to do? What went wrong? Include any error messages you saw."
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none h-32 ${
            errors.description ? 'border-red-300 bg-red-50' : 'border-gray-300'
          }`}
          disabled={isSubmitting}
        />
        {errors.description && (
          <p className="text-sm text-red-600 mt-1">⚠️ {errors.description}</p>
        )}
      </div>

      {/* Steps to Reproduce */}
      <div>
        <label htmlFor="steps" className="block text-sm font-semibold text-gray-700 mb-2">
          🔄 Steps to Reproduce *
        </label>
        <p className="text-sm text-gray-500 mb-2">
          Step-by-step instructions to reproduce the issue
        </p>
        <textarea
          id="steps"
          value={formData.steps}
          onChange={(e) => handleInputChange('steps', e.target.value)}
          placeholder="1. Go to the main page&#10;2. Fill out the input form&#10;3. Click 'Generate Plan'&#10;4. Notice that..."
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none h-32 ${
            errors.steps ? 'border-red-300 bg-red-50' : 'border-gray-300'
          }`}
          disabled={isSubmitting}
        />
        {errors.steps && (
          <p className="text-sm text-red-600 mt-1">⚠️ {errors.steps}</p>
        )}
      </div>

      {/* Expected vs Actual */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="expected" className="block text-sm font-semibold text-gray-700 mb-2">
            ✅ Expected Behavior *
          </label>
          <textarea
            id="expected"
            value={formData.expected}
            onChange={(e) => handleInputChange('expected', e.target.value)}
            placeholder="What did you expect to happen?"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none h-24 ${
              errors.expected ? 'border-red-300 bg-red-50' : 'border-gray-300'
            }`}
            disabled={isSubmitting}
          />
          {errors.expected && (
            <p className="text-sm text-red-600 mt-1">⚠️ {errors.expected}</p>
          )}
        </div>

        <div>
          <label htmlFor="actual" className="block text-sm font-semibold text-gray-700 mb-2">
            ❌ Actual Behavior *
          </label>
          <textarea
            id="actual"
            value={formData.actual}
            onChange={(e) => handleInputChange('actual', e.target.value)}
            placeholder="What actually happened instead?"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none h-24 ${
              errors.actual ? 'border-red-300 bg-red-50' : 'border-gray-300'
            }`}
            disabled={isSubmitting}
          />
          {errors.actual && (
            <p className="text-sm text-red-600 mt-1">⚠️ {errors.actual}</p>
          )}
        </div>
      </div>

      {/* Urgency */}
      <div>
        <label htmlFor="urgency" className="block text-sm font-semibold text-gray-700 mb-2">
          🚨 Urgency Level *
        </label>
        <select
          id="urgency"
          value={formData.urgency}
          onChange={(e) => handleInputChange('urgency', e.target.value)}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.urgency ? 'border-red-300 bg-red-50' : 'border-gray-300'
          }`}
          disabled={isSubmitting}
        >
          <option value="">Select urgency level</option>
          {URGENCY_LEVELS.map(level => (
            <option key={level.value} value={level.value}>
              {level.label}
            </option>
          ))}
        </select>
        {errors.urgency && (
          <p className="text-sm text-red-600 mt-1">⚠️ {errors.urgency}</p>
        )}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 px-6 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <>
            <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
            Submitting...
          </>
        ) : (
          <>
            📤 Submit Bug Report
          </>
        )}
      </button>

      {/* Note */}
      <div className="text-sm text-gray-500 text-center">
        <p>
          * Required fields. All submissions are reviewed by our development team.
        </p>
      </div>
    </form>
  );
}
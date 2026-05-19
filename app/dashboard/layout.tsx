import Link from 'next/link';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo and Main Navigation */}
            <div className="flex items-center gap-8">
              <Link href="/" className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-lg">🎯</span>
                </div>
                <span className="font-bold text-gray-900">Keystone AI</span>
              </Link>

              <div className="flex items-center gap-6">
                <Link
                  href="/dashboard/tickets"
                  className="text-gray-600 hover:text-gray-900 font-medium"
                >
                  Support Tickets
                </Link>
              </div>
            </div>

            {/* Right side navigation */}
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="text-gray-600 hover:text-gray-900 text-sm"
              >
                ← Back to Main App
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      {children}
    </div>
  );
}
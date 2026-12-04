import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Terjadi gangguan tak terduga pada aplikasi.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage =
        'Maaf, terjadi gangguan saat memuat halaman pembelajaran. Silakan muat ulang halaman.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && parsed.error) {
          friendlyMessage = `Koneksi data terganggu (${parsed.operationType}): ${parsed.error}`;
        }
      } catch {
        // non-json error
      }

      return (
        <div className="min-h-screen bg-[#F6F9FD] flex items-center justify-center p-6">
          <div className="edu-card max-w-md w-full p-8 text-center">
            <div className="w-14 h-14 rounded-[18px] bg-[#FEECEC] text-[#E52424] flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-bold text-[#14213D] mb-2">
              Halaman Mengalami Gangguan
            </h1>
            <p className="text-sm text-[#6C7890] leading-relaxed mb-6">
              {friendlyMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[18px] bg-[#0757C9] text-white font-semibold hover:bg-[#063B8F] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Muat Ulang Aplikasi
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

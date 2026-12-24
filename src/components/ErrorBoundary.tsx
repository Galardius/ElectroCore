import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'שגיאת ריצה בלתי צפויה בממשק.',
    };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[MECHANIX ErrorBoundary]', error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  override render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        dir="rtl"
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          padding: 24,
          background: 'var(--bg, #eef2f7)',
          color: 'var(--text, #0f172a)',
        }}
      >
        <div
          className="card"
          role="alert"
          style={{
            maxWidth: 480,
            width: '100%',
            padding: 24,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            borderRight: '4px solid var(--status-err, #ef4444)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={24} color="var(--status-err, #ef4444)" />
            <h1 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>
              אירעה שגיאה בלתי צפויה במערכת
            </h1>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary, #475569)', margin: 0 }}>
            הנתונים המקומיים שלך לא נמחקו. ניתן לנסות לשחזר את התצוגה או לרענן את העמוד.
          </p>
          {this.state.errorMessage && (
            <div
              className="recessed mono"
              style={{
                padding: '8px 10px',
                fontSize: '0.78rem',
                direction: 'ltr',
                textAlign: 'left',
                overflowX: 'auto',
              }}
            >
              {this.state.errorMessage}
            </div>
          )}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn-led" onClick={this.handleRetry}>
              <RotateCcw size={15} />
              נסה להמשיך
            </button>
            <button
              type="button"
              className="btn-tactile"
              onClick={() => window.location.reload()}
            >
              רענן עמוד
            </button>
          </div>
        </div>
      </div>
    );
  }
}

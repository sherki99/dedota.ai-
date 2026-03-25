'use client';

// Offline page for PWA
export default function OfflinePage() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f9fafb',
      fontFamily: 'system-ui, sans-serif',
      padding: '20px',
      textAlign: 'center',
    }}>
      <div>
        <h1 style={{ fontSize: '48px', marginBottom: '16px' }}>📴</h1>
        <h2 style={{ color: '#2563eb', fontSize: '24px', marginBottom: '12px' }}>
          Sei Offline
        </h2>
        <p style={{ color: '#6b7280', marginBottom: '24px', maxWidth: '300px' }}>
          DEDOTTO.ai ha bisogno di internet per analizzare gli scontrini.
        </p>
        <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '24px' }}>
          Tranquillo: non salviamo mai i tuoi dati.
          <br />
          Riprova quando sei connesso.
        </p>
        <button
          onClick={() => window.location.reload()}
          style={{
            padding: '12px 24px',
            backgroundColor: '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            cursor: 'pointer',
          }}
        >
          Riprova
        </button>
      </div>
    </div>
  );
}

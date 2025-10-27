import React from 'react';

const TestApp = () => {
  return (
    <div style={{ padding: '20px', background: '#f0f0f0', minHeight: '100vh' }}>
      <h1 style={{ color: '#333', fontSize: '24px' }}>Pixel Workbench Test</h1>
      <p style={{ color: '#666', fontSize: '16px' }}>
        If you can see this, React is working properly.
      </p>
      <div style={{ 
        background: 'white', 
        padding: '20px', 
        borderRadius: '8px', 
        marginTop: '20px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ color: '#333', fontSize: '18px', marginBottom: '10px' }}>
          System Check:
        </h2>
        <ul style={{ color: '#666' }}>
          <li>✅ React is loaded</li>
          <li>✅ Components are rendering</li>
          <li>✅ CSS is working</li>
        </ul>
        <button 
          style={{ 
            background: '#007acc', 
            color: 'white', 
            border: 'none', 
            padding: '8px 16px', 
            borderRadius: '4px',
            marginTop: '10px',
            cursor: 'pointer'
          }}
          onClick={() => alert('Button clicked! React events are working.')}
        >
          Test Click
        </button>
      </div>
    </div>
  );
};

export default TestApp;
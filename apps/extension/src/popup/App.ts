/**
 * ClickAPI Extension Popup — App.tsx
 *
 * Minimal React app rendered inside the extension popup.
 * Future implementation will add:
 * - Auth state (logged in / out)
 * - Recording controls (start, pause, stop)
 * - Recent recordings list
 * - Quick link to dashboard
 */

// NOTE: React will be bundled via webpack
// This file is a placeholder stub for the popup UI

document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('root');
  if (!root) return;

  root.innerHTML = `
    <div style="
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 480px;
      gap: 16px;
      padding: 24px;
    ">
      <div style="
        width: 48px;
        height: 48px;
        background: linear-gradient(135deg, #6C5CE7, #00D4FF);
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
      ">⚡</div>
      <div style="text-align: center;">
        <h1 style="
          font-size: 20px;
          font-weight: 700;
          color: #F8FAFC;
          margin-bottom: 6px;
        ">ClickAPI Recorder</h1>
        <p style="
          font-size: 13px;
          color: #94A3B8;
          line-height: 1.5;
        ">Turn Browser Actions into Secure APIs</p>
      </div>
      <div style="
        width: 100%;
        padding: 12px;
        background: rgba(108,92,231,0.15);
        border: 1px solid rgba(108,92,231,0.3);
        border-radius: 10px;
        text-align: center;
        font-size: 12px;
        color: #94A3B8;
      ">
        Extension UI coming in the next prompt 🚀
      </div>
      <a
        href="http://localhost:3000/dashboard"
        target="_blank"
        style="
          display: block;
          width: 100%;
          padding: 10px;
          background: #6C5CE7;
          color: #fff;
          border-radius: 8px;
          text-align: center;
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
        "
      >Open Dashboard</a>
    </div>
  `;
});

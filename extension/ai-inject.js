// Runs on claude.ai / chatgpt.com / gemini.google.com.
// Picks up a prompt (and optional image) left by the new tab page and types it into the chat composer.
(async () => {
  const { pending } = await chrome.storage.local.get('pending');
  if (!pending || Date.now() - pending.ts > 60000) return;
  const h = location.hostname.replace(/^www\./, '');
  if (!(h === pending.host || (pending.host === 'chatgpt.com' && h === 'chat.openai.com'))) return;
  await chrome.storage.local.remove('pending');

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const waitFor = async (fn, ms = 20000) => {
    const t = Date.now();
    while (Date.now() - t < ms) { const v = fn(); if (v) return v; await sleep(200); }
    return null;
  };
  const SITE = {
    'claude.ai': {
      composer: () => document.querySelector('div[contenteditable="true"].ProseMirror') || document.querySelector('div[contenteditable="true"]'),
      send: () => document.querySelector('button[aria-label^="Send"]')
    },
    'chatgpt.com': {
      composer: () => document.querySelector('#prompt-textarea') || document.querySelector('div[contenteditable="true"]'),
      send: () => document.querySelector('[data-testid="send-button"]')
    },
    'gemini.google.com': {
      composer: () => document.querySelector('rich-textarea div.ql-editor') || document.querySelector('div[contenteditable="true"]'),
      send: () => document.querySelector('button[aria-label^="Send"]')
    }
  }[pending.host === 'chat.openai.com' ? 'chatgpt.com' : pending.host];

  const el = await waitFor(SITE.composer);
  if (!el) return;
  el.focus();

  if (pending.image) {
    const blob = await (await fetch(pending.image)).blob();
    const file = new File([blob], 'image.' + (blob.type.split('/')[1] || 'png'), { type: blob.type });
    const dt = new DataTransfer(); dt.items.add(file);
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
    await sleep(800);
  }
  if (pending.text) {
    el.focus();
    if (el.tagName === 'TEXTAREA') {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(el, pending.text);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    } else document.execCommand('insertText', false, pending.text);
  }
  if (!pending.autoSend) return;

  // give image uploads time to finish, then click Send (button stays disabled while uploading)
  await sleep(pending.image ? 2500 : 400);
  const btn = await waitFor(() => { const b = SITE.send(); return b && !b.disabled && b.getAttribute('aria-disabled') !== 'true' ? b : null; }, 15000);
  if (btn) btn.click();
})();

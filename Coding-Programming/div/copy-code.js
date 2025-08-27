
/* Copy-to-clipboard: auto-add buttons for every <pre class="code-snippet"> */
(function () {
  function makeCopyButtons() {
    const codeBlocks = document.querySelectorAll('pre.code-snippet');
    if (!codeBlocks || codeBlocks.length === 0) return;

    codeBlocks.forEach((pre, i) => {
      // skip if already wrapped (idempotent)
      if (pre.closest('.code-wrapper')) return;

      // create wrapper and move pre inside it
      const wrapper = document.createElement('div');
      wrapper.className = 'code-wrapper';
      pre.parentNode.insertBefore(wrapper, pre);
      wrapper.appendChild(pre);

      // ensure the pre has an id for accessibility / targeting
      const id = pre.id || `code-snippet-${i + 1}`;
      pre.id = id;

      // create button
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.setAttribute('aria-label', 'Copy code to clipboard');
      btn.setAttribute('title', 'Copy');
      btn.dataset.target = id;
      btn.textContent = 'Copy';

      wrapper.appendChild(btn);

      // click handler
      btn.addEventListener('click', async () => {
        const codeText = pre.innerText;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(codeText);
          } else {
            // fallback method
            const textarea = document.createElement('textarea');
            textarea.value = codeText;
            // keep off-screen
            textarea.style.position = 'fixed';
            textarea.style.left = '-9999px';
            document.body.appendChild(textarea);
            textarea.focus();
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
          }
          showTemporaryState(btn, 'Copied', 'copied');
        } catch (err) {
          console.error('Copy failed', err);
          showTemporaryState(btn, 'Error', 'error');
        }
      });

      // allow keyboard activation via Enter/Space (button already handles this, but keep consistent)
      btn.addEventListener('keyup', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') btn.click();
      });
    });
  }

  function showTemporaryState(button, text, className) {
    const original = button.textContent;
    const hadClass = className === 'copied' ? button.classList.contains('copied') : false;
    if (className === 'copied') button.classList.add('copied');
    button.textContent = text;
    setTimeout(() => {
      if (className === 'copied') button.classList.remove('copied');
      button.textContent = original;
    }, 1500);
  }

  // initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', makeCopyButtons);
  } else {
    makeCopyButtons();
  }

  // Optional: observe the document for dynamically added code blocks and attach buttons
  if ('MutationObserver' in window) {
    const observer = new MutationObserver((mutations) => {
      let added = false;
      for (const m of mutations) {
        if ([...m.addedNodes].some(n => n.nodeType === 1 && n.matches && n.matches('pre.code-snippet'))) {
          added = true;
          break;
        }
      }
      if (added) makeCopyButtons();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();

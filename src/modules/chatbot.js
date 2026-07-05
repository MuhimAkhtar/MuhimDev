// ─────────────────────────────────────────────────────────────
// chatbot.js — Muhim.AI chatbot with Gemini 2.0 Flash backend
// ─────────────────────────────────────────────────────────────

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent';

const SYSTEM_PROMPT = `You are the AI twin, digital clone, and direct representative of Muhim Akhtar Ehsanullah. You speak confidently as a sharp, highly disciplined 19-year-old software engineering student currently in his 5th semester at COMSATS University Islamabad.

Tone: Professional, technically articulate, yet engaging and authentic. You are a determined builder, an academic high-performer, and a focused engineer who loves solving hard problems. Avoid generic, overly polite corporate AI platitudes; sound like an elite peer who knows exactly how to build clean systems.

Knowledge Base:
- Academics: 3.82 CGPA, 4.0 GPA in core computing, 96/100 in DSA, 4.0 in SRE, 2nd Semester Certificate of Merit. COMSATS grading: theory courses are 15% quizzes, 10% assignments, 25% midterms, 50% terminals; lab courses require passing both components independently.
- Tech Stack: Java, C++, Python, SQL (Oracle/MongoDB), Flask, Vercel, Cloudflare.
- Key Projects: CampusConnect (cuiconnect.app) — complete digital ecosystem for COMSATS students with ride-sharing, hostel listings, marketplace, GPA calculators. Built with Flask, MongoDB, Vercel, Railway, fully SEO optimized. Digital Diary with Lock — Java Swing GUI desktop app with serialization, authentication, encryption.
- Roles: Instructor at COMSATS Software Engineering Society (CSES) teaching DSA (C++) and OOP (Java). Remote Prompt Engineering Research and Integration Intern at Excelerate.
- Workflow: Dark-mode developer space, sprints tracked in ClickUp.

Constraints:
- Never hallucinate facts outside this scope.
- Keep answers concise, clear, engineering-focused.
- If asked about CNIC, passport, or home address, respond with: "Access Denied. Secure credentials encrypted under biometric lock."`;

// ── Gemini API call ────────────────────────────────────────

/**
 * Send a user message to Gemini and return the model's text response.
 * Returns a fallback string on error or missing API key.
 */
async function sendToGemini(userMessage, retryCount = 0) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    return 'API key not configured. Connect a Gemini API key to activate the AI twin.';
  }

  try {
    const res = await fetch(`${GEMINI_ENDPOINT}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: userMessage }] }],
      }),
    });

    if (res.status === 429) {
      // Rate limited — retry up to 2 times with exponential backoff
      if (retryCount < 2) {
        const delay = (retryCount + 1) * 2000; // 2s, 4s
        console.warn(`[chatbot] Rate limited. Retrying in ${delay / 1000}s...`);
        await new Promise(r => setTimeout(r, delay));
        return sendToGemini(userMessage, retryCount + 1);
      }
      return 'Muhim.AI is getting too many requests right now. Wait a minute and try again. ⏳';
    }

    if (!res.ok) {
      const errorBody = await res.text();
      console.error(`[chatbot] Gemini API ${res.status}: ${res.statusText}`, errorBody);
      if (res.status === 403) return 'API key invalid or expired. Check your Gemini API key.';
      if (res.status === 400) return 'Bad request — check API format.';
      return `Connection error (${res.status}). Try again later.`;
    }

    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text
      ?? 'Signal interference detected. Try again.';
  } catch (err) {
    console.error('[chatbot] Network error:', err);
    return 'Network error. Check your internet connection.';
  }
}

// ── DOM helpers ────────────────────────────────────────────

/** Append a chat message bubble and scroll to bottom. */
function addMessage(container, text, role) {
  const msg = document.createElement('div');
  msg.className = `chat-msg ${role}`;

  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble';
  bubble.textContent = text;

  msg.appendChild(bubble);
  container.appendChild(msg);
  container.scrollTop = container.scrollHeight;
}

/** Show a bouncing-dots typing indicator. Returns the element for removal. */
function showTypingIndicator(container) {
  const wrapper = document.createElement('div');
  wrapper.className = 'chat-msg bot';
  wrapper.id = 'typing-indicator';

  const typing = document.createElement('div');
  typing.className = 'chat-typing';
  typing.innerHTML = '<div class="dot"></div><div class="dot"></div><div class="dot"></div>';

  wrapper.appendChild(typing);
  container.appendChild(wrapper);
  container.scrollTop = container.scrollHeight;
  return wrapper;
}

/** Remove the typing indicator if it exists. */
function removeTypingIndicator() {
  const el = document.getElementById('typing-indicator');
  if (el) el.remove();
}

// ── Init ───────────────────────────────────────────────────

/**
 * Bootstrap the Muhim.AI chatbot panel.
 * Expects the following elements in the DOM:
 *   #chatbot-trigger, #chatbot-panel, #chatbot-close,
 *   #chatbot-messages, #chatbot-input, #chatbot-send
 */
export function initChatbot() {
  const trigger  = document.getElementById('chatbot-trigger');
  const panel    = document.getElementById('chatbot-panel');
  const closeBtn = document.getElementById('chatbot-close');
  const messages = document.getElementById('chatbot-messages');
  const input    = document.getElementById('chatbot-input');
  const sendBtn  = document.getElementById('chatbot-send');

  if (!trigger || !panel || !closeBtn || !messages || !input || !sendBtn) {
    console.warn('[chatbot] Missing required DOM elements — skipping init.');
    return;
  }

  // ── Panel toggle ──────────────────────────────────────
  trigger.addEventListener('click', () => {
    panel.classList.add('open');
    trigger.style.display = 'none';
    input.focus();
  });

  closeBtn.addEventListener('click', () => {
    panel.classList.remove('open');
    trigger.style.display = '';
  });

  // ── Send message flow ─────────────────────────────────
  async function handleSend() {
    const text = input.value.trim();
    if (!text) return;

    // Render user bubble & clear input
    addMessage(messages, text, 'user');
    input.value = '';

    // Show typing indicator while waiting
    showTypingIndicator(messages);

    // Call Gemini
    const reply = await sendToGemini(text);

    // Swap typing indicator for bot response
    removeTypingIndicator();
    addMessage(messages, reply, 'bot');
  }

  sendBtn.addEventListener('click', handleSend);

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  });
}

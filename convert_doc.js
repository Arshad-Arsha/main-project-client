import fs from 'fs';
import { marked } from 'marked';

// Read the markdown file
const markdownContent = fs.readFileSync('documentationmainproject', 'utf-8');

// Configure marked to handle GFM (GitHub Flavored Markdown)
marked.setOptions({
  gfm: true,
  breaks: true,
});

// Convert Markdown to HTML
const bodyContent = marked.parse(markdownContent);

// Build the complete HTML with gorgeous styling and CDN scripts
const htmlTemplate = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CareConnect — Technical Documentation</title>
  
  <!-- Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
  
  <!-- Prism.js for Syntax Highlighting -->
  <link href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-tomorrow.min.css" rel="stylesheet" />
  
  <!-- Custom CSS for Premium Design -->
  <style>
    :root {
      --bg-primary: #0f172a;
      --bg-secondary: #1e293b;
      --text-primary: #f8fafc;
      --text-secondary: #94a3b8;
      --accent: #38bdf8;
      --accent-gradient: linear-gradient(135deg, #38bdf8 0%, #818cf8 100%);
      --border-color: #334155;
      --table-header-bg: #1e293b;
      --table-row-alt: #1e293b4d;
      --sidebar-width: 320px;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Plus Jakarta Sans', sans-serif;
      background-color: var(--bg-primary);
      color: var(--text-primary);
      line-height: 1.6;
      display: flex;
      min-height: 100vh;
    }

    /* Scrollbar */
    ::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }
    ::-webkit-scrollbar-track {
      background: var(--bg-primary);
    }
    ::-webkit-scrollbar-thumb {
      background: var(--border-color);
      border-radius: 4px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: var(--accent);
    }

    /* Sidebar Navigation */
    .sidebar {
      width: var(--sidebar-width);
      background-color: var(--bg-secondary);
      border-right: 1px solid var(--border-color);
      position: fixed;
      top: 0;
      bottom: 0;
      left: 0;
      padding: 2.5rem 1.5rem;
      overflow-y: auto;
      z-index: 10;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 2.5rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--border-color);
    }

    .brand-logo {
      width: 36px;
      height: 36px;
      background: var(--accent-gradient);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      color: #fff;
      font-size: 1.2rem;
    }

    .brand-title {
      font-size: 1.25rem;
      font-weight: 700;
      background: var(--accent-gradient);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .nav-list {
      list-style: none;
    }

    .nav-item {
      margin-bottom: 0.5rem;
    }

    .nav-link {
      display: block;
      padding: 0.75rem 1rem;
      color: var(--text-secondary);
      text-decoration: none;
      border-radius: 8px;
      font-size: 0.95rem;
      font-weight: 500;
      transition: all 0.2s ease;
    }

    .nav-link:hover {
      color: var(--text-primary);
      background-color: rgba(255, 255, 255, 0.05);
    }

    .nav-link.active {
      color: #fff;
      background: var(--accent-gradient);
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(56, 189, 248, 0.2);
    }

    /* Main Content */
    .main-content {
      margin-left: var(--sidebar-width);
      padding: 3rem 4rem;
      flex-grow: 1;
      max-width: calc(100% - var(--sidebar-width));
      overflow-x: hidden;
    }

    .container {
      max-width: 1000px;
      margin: 0 auto;
    }

    /* Action Bar */
    .action-bar {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .btn {
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.9rem;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.2s ease;
      border: none;
      font-family: inherit;
    }

    .btn-primary {
      background: var(--accent-gradient);
      color: white;
      box-shadow: 0 4px 12px rgba(56, 189, 248, 0.2);
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(56, 189, 248, 0.3);
    }

    /* Typography & Elements */
    h1 {
      font-size: 2.5rem;
      font-weight: 800;
      margin-bottom: 1.5rem;
      background: var(--accent-gradient);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      border-bottom: 2px solid var(--border-color);
      padding-bottom: 1rem;
    }

    h2 {
      font-size: 1.8rem;
      font-weight: 700;
      margin-top: 3.5rem;
      margin-bottom: 1.5rem;
      color: var(--text-primary);
      display: flex;
      align-items: center;
      gap: 0.5rem;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 0.5rem;
    }

    h3 {
      font-size: 1.35rem;
      font-weight: 600;
      margin-top: 2rem;
      margin-bottom: 1rem;
      color: var(--accent);
    }

    h4 {
      font-size: 1.1rem;
      font-weight: 600;
      margin-top: 1.5rem;
      margin-bottom: 0.75rem;
      color: var(--text-primary);
    }

    p {
      margin-bottom: 1.25rem;
      color: var(--text-secondary);
      font-size: 1.05rem;
      font-weight: 400;
    }

    /* Lists */
    ul, ol {
      margin-left: 1.5rem;
      margin-bottom: 1.5rem;
      color: var(--text-secondary);
    }

    li {
      margin-bottom: 0.5rem;
      font-size: 1.05rem;
    }

    /* Quotes / Alerts */
    blockquote {
      background-color: var(--bg-secondary);
      border-left: 4px solid var(--accent);
      padding: 1rem 1.5rem;
      margin: 1.5rem 0;
      border-radius: 0 8px 8px 0;
    }

    blockquote p {
      margin-bottom: 0;
      color: var(--text-primary);
      font-style: italic;
    }

    /* Alerts mapping from GitHub markdown alerts */
    .alert-caution {
      background-color: #451a1a4d;
      border-left: 4px solid #ef4444;
      padding: 1rem 1.5rem;
      margin: 1.5rem 0;
      border-radius: 8px;
    }
    .alert-tip {
      background-color: #1a452a4d;
      border-left: 4px solid #10b981;
      padding: 1rem 1.5rem;
      margin: 1.5rem 0;
      border-radius: 8px;
    }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 2rem 0;
      font-size: 0.95rem;
      background-color: var(--bg-secondary);
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0,0,0,0.15);
      border: 1px solid var(--border-color);
    }

    th, td {
      padding: 1rem 1.25rem;
      text-align: left;
    }

    th {
      background-color: var(--table-header-bg);
      color: #fff;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 0.8rem;
      letter-spacing: 0.05em;
      border-bottom: 1px solid var(--border-color);
    }

    td {
      border-bottom: 1px solid var(--border-color);
      color: var(--text-secondary);
    }

    tr:last-child td {
      border-bottom: none;
    }

    tr:nth-child(even) {
      background-color: var(--table-row-alt);
    }

    tr:hover td {
      color: var(--text-primary);
      background-color: rgba(255, 255, 255, 0.02);
    }

    /* Code Blocks */
    code {
      font-family: 'Fira Code', monospace;
      font-size: 0.9rem;
      padding: 0.2rem 0.4rem;
      background-color: rgba(255, 255, 255, 0.08);
      border-radius: 4px;
      color: #f43f5e;
    }

    pre code {
      padding: 0;
      background-color: transparent;
      color: inherit;
    }

    pre {
      background-color: #0b0f19 !important;
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 1.5rem !important;
      margin: 1.5rem 0;
      overflow-x: auto;
    }

    /* Mermaid Center */
    .mermaid {
      background-color: white;
      padding: 2rem;
      border-radius: 12px;
      margin: 2rem 0;
      display: flex;
      justify-content: center;
      box-shadow: 0 10px 30px rgba(0,0,0,0.15);
      overflow-x: auto;
    }

    /* Print styling specifically optimized for perfect PDF export */
    @media print {
      :root {
        --bg-primary: #ffffff;
        --bg-secondary: #ffffff;
        --text-primary: #0f172a;
        --text-secondary: #334155;
        --border-color: #e2e8f0;
        --table-header-bg: #f1f5f9;
        --table-row-alt: #f8fafc;
      }

      body {
        background-color: #fff;
        color: #000;
        display: block;
      }

      .sidebar, .action-bar {
        display: none !important;
      }

      .main-content {
        margin-left: 0 !important;
        padding: 0 !important;
        max-width: 100% !important;
      }

      .container {
        max-width: 100% !important;
      }

      h1 {
        color: #000;
        border-bottom: 2px solid #000;
        page-break-after: avoid;
        margin-top: 0;
      }

      h2 {
        color: #0f172a;
        border-bottom: 1px solid #cbd5e1;
        page-break-after: avoid;
        margin-top: 3rem;
      }

      h3, h4 {
        color: #0f172a;
        page-break-after: avoid;
      }

      p, ul, ol, table, pre, blockquote, .mermaid {
        page-break-inside: avoid;
      }

      pre {
        background-color: #f8fafc !important;
        border: 1px solid #e2e8f0;
        color: #0f172a;
      }

      code {
        color: #b91c1c;
        background-color: #f1f5f9;
      }

      table {
        box-shadow: none;
        border: 1px solid #cbd5e1;
      }

      th {
        color: #0f172a;
        border-bottom: 2px solid #cbd5e1;
      }

      td {
        border-bottom: 1px solid #e2e8f0;
        color: #334155;
      }

      blockquote {
        border-left: 4px solid #475569;
        background-color: #f8fafc;
      }

      .mermaid {
        box-shadow: none;
        border: 1px solid #e2e8f0;
      }
    }
  </style>
</head>
<body>

  <!-- Sidebar Navigation -->
  <aside class="sidebar">
    <div class="brand">
      <div class="brand-logo">CC</div>
      <div class="brand-title">CareConnect</div>
    </div>
    <ul class="nav-list">
      <li class="nav-item"><a href="#1-project-overview" class="nav-link active">1. Project Overview</a></li>
      <li class="nav-item"><a href="#2-tech-stack--dependencies" class="nav-link">2. Tech Stack & Deps</a></li>
      <li class="nav-item"><a href="#3-project-structure" class="nav-link">3. Project Structure</a></li>
      <li class="nav-item"><a href="#4-getting-started" class="nav-link">4. Getting Started</a></li>
      <li class="nav-item"><a href="#5-environment-variables" class="nav-link">5. Environment Variables</a></li>
      <li class="nav-item"><a href="#6-frontend-architecture" class="nav-link">6. Frontend Architecture</a></li>
      <li class="nav-item"><a href="#7-backend-architecture" class="nav-link">7. Backend Architecture</a></li>
      <li class="nav-item"><a href="#8-api-reference" class="nav-link">8. API Reference</a></li>
      <li class="nav-item"><a href="#9-authentication-flow" class="nav-link">9. Authentication Flow</a></li>
      <li class="nav-item"><a href="#10-role--permission-model" class="nav-link">10. Role & Permissions</a></li>
      <li class="nav-item"><a href="#11-data-models-schemas" class="nav-link">11. Data Models</a></li>
      <li class="nav-item"><a href="#12-frontend--backend-data-flow" class="nav-link">12. Data Flow Map</a></li>
      <li class="nav-item"><a href="#13-enum--dropdown-reference" class="nav-link">13. Enum & Reference</a></li>
    </ul>
  </aside>

  <!-- Main Content Area -->
  <main class="main-content">
    <div class="container">
      
      <!-- Action Bar -->
      <div class="action-bar">
        <button class="btn btn-primary" onclick="window.print()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
          Print / Save as PDF
        </button>
      </div>

      <!-- Markdown-parsed content gets injected here -->
      <div id="content-body">
        ${bodyContent}
      </div>

    </div>
  </main>

  <!-- PrismJS scripts for code highlighting -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-core.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/plugins/autoloader/prism-autoloader.min.js"></script>

  <!-- Mermaid.js for Rendering Diagrams -->
  <script type="module">
    import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs';
    mermaid.initialize({ 
      startOnLoad: true,
      theme: 'default',
      securityLevel: 'loose',
      flowchart: { useMaxWidth: true, htmlLabels: true }
    });
  </script>

  <!-- Custom JS to manage active sidebar link on scroll & map GFM elements -->
  <script>
    document.addEventListener('DOMContentLoaded', () => {
      // Map GitHub markdown custom blocks to beautiful alert styled divs
      const blockquotes = document.querySelectorAll('blockquote');
      blockquotes.forEach(bq => {
        const text = bq.innerHTML;
        if (text.includes('[!CAUTION]')) {
          bq.className = 'alert-caution';
          bq.innerHTML = text.replace('[!CAUTION]', '<strong>⚠️ CAUTION:</strong>');
        } else if (text.includes('[!TIP]')) {
          bq.className = 'alert-tip';
          bq.innerHTML = text.replace('[!TIP]', '<strong>💡 TIP:</strong>');
        }
      });

      // Simple active link highlight on scroll
      const sections = document.querySelectorAll('h2');
      const navLinks = document.querySelectorAll('.nav-link');

      window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
          const sectionTop = section.offsetTop;
          if (pageYOffset >= sectionTop - 150) {
            current = section.getAttribute('id');
          }
        });

        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + current) {
            link.classList.add('active');
          }
        });
      });
    });
  </script>
</body>
</html>`;

fs.writeFileSync('documentation.html', htmlTemplate);
console.log('Successfully generated beautifully-styled documentation.html!');

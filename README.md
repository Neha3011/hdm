# HBase Desktop Manager (HDM)

<div align="center">
  <img src="https://hbase.apache.org/images/hbase_logo_with_orca_large.png" alt="HBase" width="300" />
  
  **A modern, full-featured desktop application for managing HBase databases**
  
  [![Electron](https://img.shields.io/badge/Electron-28-47848F?style=flat&logo=electron)](https://electronjs.org)
  [![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react)](https://reactjs.org)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat&logo=typescript)](https://typescriptlang.org)
  [![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat&logo=vite)](https://vitejs.dev)
</div>

---

## ✨ Features

### Core Features
- 🔌 **Connection Management** - Save and manage multiple HBase connections
- 📁 **Namespace Management** - Create, list, and delete namespaces
- 📊 **Table Management** - Full CRUD for tables and column families
- 📝 **Data Browser** - Scan, search, and edit table data
- 🔍 **Query Builder** - Visual filter builder for complex scans
- 🗺️ **Region Management** - View and manage table regions
- 📸 **Snapshot Management** - Create, restore, and clone snapshots
- ⚙️ **Maintenance Tools** - Compaction, flush, and more

### UI/UX
- 🌙 Beautiful dark theme with green accents (HBase-inspired)
- ⚡ Fast and responsive with virtual scrolling
- 🎨 Modern design with smooth animations
- ⌨️ Keyboard shortcuts for power users

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- pnpm 8+

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/hdm.git
cd hdm

# Install dependencies
pnpm install

# Start development servers
pnpm dev
```

This will start:
- Backend API server on `http://localhost:3001`
- Vite dev server on `http://localhost:5173`
- Electron app with hot reload

### Building for Production

```bash
# Build all packages
pnpm build

# Build just the desktop app
pnpm build:desktop
```

---

## 🏗️ Project Structure

```
hdm/
├── apps/
│   ├── desktop/          # Electron + React frontend
│   │   ├── electron/     # Electron main process
│   │   └── src/          # React application
│   │
│   └── backend/          # Node.js API server
│       └── src/
│           ├── routes/   # Express routes
│           └── hbase/    # HBase client
│
├── packages/
│   └── shared/           # Shared types & utilities
│
├── tests/
│   └── e2e/              # Playwright E2E tests
│
└── package.json
```

---

## 🧪 Testing

```bash
# Run E2E tests
pnpm test

# Run with UI
pnpm test:e2e -- --ui

# Run headed (see browser)
pnpm test:e2e -- --headed
```

---

## 📦 Tech Stack

| Category | Technology |
|----------|------------|
| Frontend | React 18, TypeScript, Tailwind CSS |
| Desktop | Electron 28 |
| Build | Vite 5 |
| Backend | Node.js, Express, TypeScript |
| State | Zustand, TanStack Query |
| Testing | Playwright |
| Animation | Framer Motion |
| Icons | Lucide React |

---

## 🔧 Configuration

### Environment Variables

```bash
# Backend
PORT=3001           # API server port
LOG_LEVEL=info      # Logging level

# HBase (when connecting to real HBase)
HBASE_HOST=localhost
HBASE_PORT=9090
HBASE_PROTOCOL=thrift
```

---

## 📖 Development

### Running Individual Services

```bash
# Run just the backend
pnpm dev:backend

# Run just the desktop app
pnpm dev:desktop
```

### Adding New Features

1. Add types to `packages/shared/src/index.ts`
2. Add API endpoints in `apps/backend/src/routes/`
3. Add API client methods in `apps/desktop/src/services/api.ts`
4. Create UI components and pages

---

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines before submitting a PR.

---

## 📄 License

MIT License - see LICENSE file for details.

---

<div align="center">
  Made with ❤️ for the HBase community
</div>

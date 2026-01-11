# HBase Desktop Manager (HDM) - Project Plan

## 🎯 Project Overview

A full-featured desktop application for managing HBase databases, built with modern technologies for a seamless user experience.

---

## 🛠 Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | React 18 + TypeScript | UI components & state management |
| **Build Tool** | Vite | Fast development & bundling |
| **Desktop** | Electron | Cross-platform desktop app |
| **Backend** | Node.js + TypeScript + Express | HBase API bridge |
| **HBase Client** | HBase Thrift2 / REST API | Database communication |
| **Testing** | Playwright | E2E testing |
| **Styling** | Tailwind CSS | Utility-first styling |
| **State** | Zustand | Lightweight state management |
| **Icons** | Lucide React | Modern icon set |

---

## 📋 Core HBase Features to Manage

### 1. **Connection Management**
- Multiple connection profiles
- Connection testing
- Save/load configurations
- Connection status monitoring

### 2. **Namespace Operations**
- List all namespaces
- Create namespace
- Drop namespace
- Namespace properties

### 3. **Table Management**
- List tables (by namespace)
- Create table with column families
- Describe table schema
- Enable/Disable table
- Drop table
- Truncate table
- Alter table (modify column families)
- Table properties (compression, versions, TTL, etc.)

### 4. **Column Family Management**
- Add column family
- Modify column family properties
- Delete column family
- View column family details (compression, block size, versions, etc.)

### 5. **Data Browser & Operations**
- Scan tables with pagination
- Get row by key
- Put/Insert rows
- Delete rows
- Delete cells
- Cell-level editing
- Binary data preview
- Multiple data format views (String, Hex, JSON, Base64)

### 6. **Query Builder**
- Scan with filters (RowFilter, ColumnFilter, ValueFilter, etc.)
- Time range queries
- Column qualifier filters
- Limit/offset for scans
- Export query results

### 7. **Region Management**
- View regions per table
- Region server assignment
- Split region
- Merge regions
- Move region
- Region load information

### 8. **Cluster Monitoring**
- Master server info
- Region servers list & status
- Cluster health metrics
- Dead servers
- Backup masters

### 9. **Snapshot Management**
- List snapshots
- Create snapshot
- Restore snapshot
- Clone snapshot to new table
- Delete snapshot
- Export snapshot

### 10. **Maintenance Operations**
- Major compaction
- Minor compaction
- Flush table
- Balance cluster
- Catalog janitor

### 11. **Import/Export**
- Export table data (CSV, JSON)
- Import data from files
- Bulk load support

---

## 🏗 Project Structure

```
hdm/
├── apps/
│   ├── desktop/                 # Electron + React frontend
│   │   ├── electron/            # Electron main process
│   │   │   ├── main.ts
│   │   │   ├── preload.ts
│   │   │   └── ipc/
│   │   ├── src/                 # React application
│   │   │   ├── components/      # Reusable UI components
│   │   │   ├── pages/           # Page components
│   │   │   ├── hooks/           # Custom React hooks
│   │   │   ├── stores/          # Zustand stores
│   │   │   ├── services/        # API service layer
│   │   │   ├── types/           # TypeScript types
│   │   │   ├── utils/           # Utility functions
│   │   │   ├── App.tsx
│   │   │   └── main.tsx
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   ├── electron.vite.config.ts
│   │   └── package.json
│   │
│   └── backend/                 # Node.js backend server
│       ├── src/
│       │   ├── controllers/     # Request handlers
│       │   ├── services/        # Business logic
│       │   ├── routes/          # API routes
│       │   ├── middleware/      # Express middleware
│       │   ├── hbase/           # HBase client wrapper
│       │   ├── types/           # TypeScript types
│       │   ├── utils/           # Utility functions
│       │   └── index.ts
│       ├── tsconfig.json
│       └── package.json
│
├── packages/
│   └── shared/                  # Shared types & utilities
│       ├── src/
│       │   ├── types/           # Shared TypeScript types
│       │   └── utils/           # Shared utilities
│       └── package.json
│
├── tests/
│   └── e2e/                     # Playwright E2E tests
│       ├── fixtures/
│       ├── pages/               # Page object models
│       ├── specs/               # Test specifications
│       └── playwright.config.ts
│
├── package.json                 # Root package.json (workspace)
├── pnpm-workspace.yaml          # PNPM workspace config
├── tsconfig.base.json           # Base TypeScript config
└── README.md
```

---

## 📅 Development Phases

### **Phase 1: Project Foundation** (Setup & Infrastructure)
**Duration: ~2 hours**

1. Initialize monorepo structure with PNPM workspaces
2. Set up Vite + React + TypeScript for frontend
3. Configure Electron integration with Vite
4. Set up Node.js + Express + TypeScript backend
5. Configure Playwright for testing
6. Establish IPC communication patterns
7. Set up Tailwind CSS & design tokens
8. Create base component library

**Deliverables:**
- Working Electron app shell
- Backend server running
- Hot reload working for both
- Basic IPC communication

---

### **Phase 2: Connection & Backend Core** (HBase Integration)
**Duration: ~3 hours**

1. Implement HBase Thrift2 client wrapper
2. Connection manager with profile storage
3. Connection test endpoint
4. Cluster info API endpoints
5. Error handling & logging
6. Health check endpoints

**API Endpoints:**
```
POST   /api/connections/test
GET    /api/cluster/status
GET    /api/cluster/master
GET    /api/cluster/region-servers
```

**Deliverables:**
- HBase client connecting successfully
- Connection profiles saved locally
- Cluster status retrievable

---

### **Phase 3: UI Foundation & Dashboard**
**Duration: ~2 hours**

1. Main application layout (sidebar, content area, status bar)
2. Navigation system with routing
3. Connection configuration UI
4. Dashboard with cluster overview
5. Theme system (dark/light mode)
6. Loading states & error handling UI

**Deliverables:**
- Beautiful, functional dashboard
- Connection management UI
- Responsive layout

---

### **Phase 4: Namespace & Table Management**
**Duration: ~3 hours**

1. Namespace list view
2. Create/delete namespace dialogs
3. Table list with filtering
4. Table creation wizard (column families, properties)
5. Table detail view with schema
6. Enable/disable/drop table actions
7. Column family editor

**API Endpoints:**
```
GET    /api/namespaces
POST   /api/namespaces
DELETE /api/namespaces/:name

GET    /api/tables
POST   /api/tables
GET    /api/tables/:name
DELETE /api/tables/:name
PUT    /api/tables/:name/enable
PUT    /api/tables/:name/disable
PUT    /api/tables/:name/column-families
```

**Deliverables:**
- Full namespace CRUD
- Full table CRUD
- Column family management

---

### **Phase 5: Data Browser & Operations**
**Duration: ~4 hours**

1. Table data browser with virtual scrolling
2. Scan configuration panel
3. Row detail view
4. Put/Insert data form
5. Delete row/cell functionality
6. Cell editor with format detection
7. Data format toggle (String, Hex, JSON, Base64)
8. Query history

**API Endpoints:**
```
GET    /api/tables/:name/scan
GET    /api/tables/:name/rows/:rowKey
POST   /api/tables/:name/rows
PUT    /api/tables/:name/rows/:rowKey
DELETE /api/tables/:name/rows/:rowKey
DELETE /api/tables/:name/rows/:rowKey/cells
```

**Deliverables:**
- Paginated data browsing
- CRUD operations on data
- Multiple data format views

---

### **Phase 6: Query Builder & Filters**
**Duration: ~2 hours**

1. Visual query builder
2. Filter type selection (Row, Column, Value, etc.)
3. Filter combination (AND/OR)
4. Time range picker
5. Query preview (shows equivalent shell command)
6. Save/load queries

**Deliverables:**
- Visual filter builder
- Complex query support
- Query save/load

---

### **Phase 7: Region & Cluster Management**
**Duration: ~2 hours**

1. Region list per table
2. Region details view
3. Region operations (split, merge, move)
4. Region server list
5. Server load visualization
6. Dead server alerts

**API Endpoints:**
```
GET    /api/tables/:name/regions
POST   /api/tables/:name/regions/:region/split
POST   /api/tables/:name/regions/merge
POST   /api/regions/:region/move
```

**Deliverables:**
- Region visibility
- Region operations
- Cluster monitoring

---

### **Phase 8: Snapshot Management**
**Duration: ~1.5 hours**

1. Snapshot list view
2. Create snapshot dialog
3. Restore snapshot workflow
4. Clone snapshot to table
5. Delete snapshot
6. Snapshot details

**API Endpoints:**
```
GET    /api/snapshots
POST   /api/snapshots
POST   /api/snapshots/:name/restore
POST   /api/snapshots/:name/clone
DELETE /api/snapshots/:name
```

**Deliverables:**
- Full snapshot management

---

### **Phase 9: Maintenance & Import/Export**
**Duration: ~2 hours**

1. Compaction triggers UI
2. Flush operations
3. Export to CSV/JSON
4. Import from files
5. Bulk operation progress

**Deliverables:**
- Maintenance operations accessible
- Data import/export working

---

### **Phase 10: Testing & Polish**
**Duration: ~2 hours**

1. Playwright E2E tests for critical flows
2. Error boundary improvements
3. Performance optimizations
4. Keyboard shortcuts
5. Final UI polish

**Deliverables:**
- Comprehensive test suite
- Production-ready application

---

## 🎨 UI Design Principles

### Color Palette (Dark Theme - Default)
```css
--bg-primary: #0f0f14          /* Deep dark background */
--bg-secondary: #1a1a24        /* Card backgrounds */
--bg-tertiary: #252532         /* Elevated surfaces */
--accent-primary: #4ade80      /* Green accent (HBase logo inspired) */
--accent-secondary: #22d3ee    /* Cyan for secondary actions */
--text-primary: #f8fafc        /* Main text */
--text-secondary: #94a3b8      /* Muted text */
--border: #2d2d3d              /* Subtle borders */
--danger: #f87171              /* Destructive actions */
--warning: #fbbf24             /* Warnings */
--success: #4ade80             /* Success states */
```

### Typography
- **Font Family**: "JetBrains Mono" for code, "Inter" for UI
- **Hierarchy**: Clear size differentiation

### Component Patterns
- Consistent card-based layouts
- Contextual actions in row hover states
- Modal dialogs for destructive actions
- Toast notifications for feedback
- Skeleton loaders for async content

---

## 🔌 Backend API Design

### RESTful Conventions
- Use proper HTTP methods
- Consistent error response format
- Pagination with cursor-based approach for large datasets
- Request validation middleware

### Error Response Format
```json
{
  "error": {
    "code": "TABLE_NOT_FOUND",
    "message": "Table 'users' does not exist",
    "details": {}
  }
}
```

### Success Response Format
```json
{
  "data": { ... },
  "meta": {
    "cursor": "...",
    "hasMore": true
  }
}
```

---

## 📦 Dependencies Overview

### Frontend (Desktop)
```json
{
  "react": "^18.x",
  "react-dom": "^18.x",
  "react-router-dom": "^6.x",
  "zustand": "^4.x",
  "tailwindcss": "^3.x",
  "lucide-react": "^0.x",
  "@tanstack/react-query": "^5.x",
  "@tanstack/react-virtual": "^3.x",
  "framer-motion": "^11.x",
  "react-hot-toast": "^2.x",
  "clsx": "^2.x"
}
```

### Electron
```json
{
  "electron": "^28.x",
  "electron-builder": "^24.x",
  "electron-vite": "^2.x"
}
```

### Backend
```json
{
  "express": "^4.x",
  "thrift": "^0.x",
  "cors": "^2.x",
  "zod": "^3.x",
  "winston": "^3.x",
  "electron-store": "^8.x"
}
```

### Testing
```json
{
  "@playwright/test": "^1.x"
}
```

---

## ✅ Ready to Build!

This plan covers all major HBase features needed for a comprehensive desktop manager. The phased approach allows for iterative development while maintaining a working application at each stage.

**Total Estimated Development Time: ~23 hours**

Shall we begin with Phase 1? 🚀

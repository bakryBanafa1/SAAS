# WhatsApp Automation SaaS Platform - Implementation Plan

## Project Overview
A complete WhatsApp Automation SaaS Platform with Evolution API integration, AI-powered auto-replies, n8n workflow automation, and a modern admin dashboard.

---

## Phase 1: Project Structure & Core Setup

### 1.1 Create Complete Folder Structure
```
D:/9router/
├── backend/
│   ├── src/
│   │   ├── config/         # Database, env, constants
│   │   ├── controllers/    # API controllers
│   │   ├── middleware/      # Auth, validation, rate limiting
│   │   ├── models/         # Database models (Prisma)
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── utils/           # Helpers
│   │   ├── websocket/       # Socket.IO handlers
│   │   └── index.js         # Entry point
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API calls
│   │   ├── store/          # State management
│   │   ├── styles/         # Global styles
│   │   ├── utils/          # Helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   └── package.json
├── docker/
│   ├── docker-compose.yml
│   ├── Dockerfile.backend
│   └── Dockerfile.frontend
├── .env.example
├── .gitignore
└── README.md
```

### 1.2 Database Schema (Prisma + SQLite)

**Users Table:**
- id, email, password (hashed), name, role (admin/user), subscription_tier, subscription_expires, created_at, updated_at

**WhatsApp Instances Table:**
- id, user_id, instance_name, instance_id (evolution), status, qr_code, phone_number, profile_picture, settings

**Contacts Table:**
- id, user_id, instance_id, name, phone, email, tags, custom_fields, last_message_at

**Messages Table:**
- id, instance_id, contact_id, direction (in/out), content, message_id, status, media_url, created_at

**Prompts Table:**
- id, user_id, name, system_prompt, model, temperature, max_tokens, is_active

**Workflows Table:**
- id, user_id, name, n8n_workflow_id, trigger_type, config, is_active

**Broadcasts Table:**
- id, user_id, instance_id, name, message_template, status, sent_count, failed_count, contacts_filter

**Analytics Table:**
- id, instance_id, date, messages_sent, messages_received, active_contacts, ai_replies

---

## Phase 2: Backend Development

### 2.1 Core Backend Setup
- Express.js with TypeScript-style JSDoc
- Prisma ORM for SQLite
- JWT authentication with refresh tokens
- Rate limiting (express-rate-limit)
- CORS configuration
- Helmet for security

### 2.2 Authentication System
- Register/Login with bcrypt
- JWT access tokens (15min) + refresh tokens (7 days)
- Password reset functionality
- Session management

### 2.3 Evolution API Integration
- Instance creation/management
- QR code generation and authentication
- Webhook setup for incoming messages
- Send text, image, video, document messages
- Typing simulation
- Connection status monitoring

### 2.4 AI Integration Service
- OpenAI GPT integration
- Claude API integration
- Prompt management system
- Response caching
- Intent detection
- Lead qualification pipeline

### 2.5 WebSocket Events
- Real-time QR code updates
- Connection status changes
- New message notifications
- Broadcast progress updates

### 2.6 API Endpoints
```
Auth: /api/auth/*
  - POST /register
  - POST /login
  - POST /refresh
  - POST /logout

Instances: /api/instances/*
  - GET / (list)
  - POST / (create)
  - GET /:id
  - PUT /:id
  - DELETE /:id
  - POST /:id/connect (generate QR)
  - POST /:id/disconnect
  - GET /:id/qr (get QR status)

Contacts: /api/contacts/*
  - GET / (list with filters)
  - POST / (create)
  - PUT /:id
  - DELETE /:id
  - POST /import (bulk import)

Messages: /api/messages/*
  - GET / (list by instance/contact)
  - POST /send
  - GET /stats

Prompts: /api/prompts/*
  - CRUD operations

Workflows: /api/workflows/*
  - CRUD operations
  - POST /:id/test
  - POST /:id/execute

Broadcasts: /api/broadcasts/*
  - GET / (list)
  - POST / (create)
  - POST /:id/send
  - POST /:id/pause
  - GET /:id/progress

Analytics: /api/analytics/*
  - GET /dashboard
  - GET /messages
  - GET /contacts
```

---

## Phase 3: Frontend Development

### 3.1 Core Setup
- React 18 with Vite
- Tailwind CSS
- React Router v6
- Zustand for state management
- React Query for API calls
- Socket.IO client

### 3.2 Authentication Pages
- Login page (modern, RTL ready)
- Register page
- Forgot password page
- Email verification

### 3.3 Dashboard Layout
- Premium sidebar with icons
- Top navbar with user menu
- Mobile responsive sidebar
- Dark/Light theme toggle
- RTL support

### 3.4 Dashboard Pages
1. **Overview/Dashboard**
   - Stats cards (messages, contacts, AI replies, active instances)
   - Message activity chart
   - Recent messages list
   - Quick actions

2. **WhatsApp Instances**
   - Instance cards with status
   - QR code modal for connection
   - Connection settings
   - Instance details page

3. **Contacts Management**
   - Searchable table
   - Filter by tags
   - Bulk actions
   - Import/Export CSV
   - Contact detail view

4. **Messages**
   - Conversation view
   - Message search
   - Media gallery
   - Message filters

5. **AI Prompts**
   - Prompt list with status
   - Prompt editor (code editor style)
   - Model selection
   - Test prompt modal
   - Prompt templates

6. **Workflows (n8n)**
   - Workflow list
   - Integration settings
   - Webhook URLs
   - Trigger logs

7. **Broadcasts**
   - Campaign list
   - Campaign builder
   - Audience selector
   - Scheduling options
   - Progress tracker

8. **Analytics**
   - Message charts (line/bar)
   - AI performance stats
   - Contact growth
   - Export reports

9. **Settings**
   - Profile settings
   - Subscription management
   - API keys
   - Team members
   - Appearance settings

---

## Phase 4: Real-time Features

### 4.1 WebSocket Events
- `qr:updated` - New QR code generated
- `instance:status` - Connection status change
- `message:new` - New incoming message
- `broadcast:progress` - Campaign progress
- `ai:reply` - AI response generated

---

## Phase 5: Docker & Deployment

### 5.1 Docker Setup
- Backend container (Node.js)
- Frontend container (Nginx)
- SQLite volume
- Environment configuration

### 5.2 docker-compose.yml
- Services: backend, frontend, nginx
- Networks and volumes
- Health checks

---

## Phase 6: Documentation & Setup

### 6.1 README.md
- Project overview
- Prerequisites
- Installation steps
- Environment variables
- API documentation
- Deployment guide

### 6.2 .env.example
- All required environment variables
- Default values
- Descriptions

---

## Implementation Order

1. **Foundation:** Project structure, package.json files, Prisma schema
2. **Backend Core:** Express setup, Prisma connection, auth system
3. **Evolution API:** Instance management, QR auth, messaging
4. **AI Integration:** Prompt system, OpenAI/Claude services
5. **Frontend Core:** React setup, routing, auth pages
6. **Dashboard:** Layout, sidebar, theme system
7. **Dashboard Pages:** All pages with full functionality
8. **Real-time:** Socket.IO integration
9. **Broadcasts:** Campaign system with queue
10. **Docker:** Containerization and deployment files
11. **Polish:** UI improvements, RTL, documentation

---

## Tech Stack Summary

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | SQLite + Prisma ORM |
| Realtime | Socket.IO |
| Auth | JWT + bcrypt |
| WhatsApp | Evolution API |
| AI | OpenAI + Claude SDK |
| Deployment | Docker + Nginx |

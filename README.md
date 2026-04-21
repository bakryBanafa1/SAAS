# WhatsApp Automation SaaS Platform

A comprehensive WhatsApp automation platform with Evolution API integration, AI-powered auto-replies, n8n workflow automation, and a modern admin dashboard.

## Features

- **WhatsApp Integration**: Connect multiple WhatsApp instances via Evolution API
- **QR Authentication**: Easy QR code connection for each instance
- **AI Auto-Replies**: OpenAI GPT and Claude integration for intelligent responses
- **Contact Management**: Import, manage, and tag contacts
- **Bulk Messaging**: Send broadcast campaigns to multiple contacts
- **Workflow Automation**: Integrate with n8n for custom automations
- **Analytics Dashboard**: Comprehensive message and AI statistics
- **Multi-language**: Full Arabic (RTL) and English support
- **Modern UI**: Dark/light theme with premium design

## Tech Stack

| Layer | Technology |
|------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | SQLite + Prisma ORM |
| Realtime | Socket.IO |
| Auth | JWT + bcrypt |
| WhatsApp | Evolution API |
| AI | OpenAI + Claude SDK |
| Deployment | Docker + Nginx |

## Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose (optional)

### Local Development

1. Clone the repository:
```bash
git clone <your-repo-url>
cd whatsapp-saas
```

2. Install backend dependencies:
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
```

3. Configure environment:
```bash
cp .env.example .env
# Edit .env with your settings
```

4. Start backend:
```bash
npm run dev
```

5. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

6. Start frontend:
```bash
npm run dev
```

7. Open your browser:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

### Docker Deployment

1. Configure environment:
```bash
cp .env.example .env
# Edit .env with your production settings
```

2. Build and run:
```bash
cd docker
docker-compose up -d
```

3. Access the application:
- Frontend: http://localhost:5173

## Environment Variables

### Backend (.env)

```env
PORT=3000
NODE_ENV=development
DATABASE_URL="file:./dev.db"

JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-refresh-token-secret

EVOLUTION_API_URL=https://your-evolution-api.com
EVOLUTION_API_KEY=your-evolution-api-key

OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

FRONTEND_URL=http://localhost:5173
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| POST | /api/auth/refresh | Refresh token |
| GET | /api/auth/profile | Get profile |
| PUT | /api/auth/profile | Update profile |

### Instances
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/instances | List instances |
| POST | /api/instances | Create instance |
| GET | /api/instances/:id | Get instance |
| PUT | /api/instances/:id | Update instance |
| DELETE | /api/instances/:id | Delete instance |
| POST | /api/instances/:id/connect | Generate QR |
| GET | /api/instances/:id/qr | Get QR status |
| POST | /api/instances/:id/disconnect | Disconnect |

### Contacts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/contacts | List contacts |
| POST | /api/contacts | Create contact |
| GET | /api/contacts/:id | Get contact |
| PUT | /api/contacts/:id | Update contact |
| DELETE | /api/contacts/:id | Delete contact |
| POST | /api/contacts/import | Bulk import |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/messages | List messages |
| POST | /api/messages/send | Send message |
| GET | /api/messages/conversation/:id | Get conversation |

### AI Prompts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/prompts | List prompts |
| POST | /api/prompts | Create prompt |
| PUT | /api/prompts/:id | Update prompt |
| DELETE | /api/prompts/:id | Delete prompt |
| POST | /api/prompts/:id/test | Test prompt |

### Workflows
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/workflows | List workflows |
| POST | /api/workflows | Create workflow |
| POST | /api/workflows/:id/test | Test workflow |
| POST | /api/workflows/:id/trigger | Trigger workflow |

### Broadcasts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/broadcasts | List broadcasts |
| POST | /api/broadcasts | Create broadcast |
| POST | /api/broadcasts/:id/send | Start broadcast |
| POST | /api/broadcasts/:id/pause | Pause broadcast |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/analytics/dashboard | Dashboard stats |
| GET | /api/analytics/messages | Message analytics |
| GET | /api/analytics/contacts | Contact analytics |
| GET | /api/analytics/ai | AI analytics |

## Project Structure

```
whatsapp-saas/
├── backend/
│   ├── src/
│   │   ├── config/         # Database, env, constants
│   │   ├── controllers/    # API controllers
│   │   ├── middleware/      # Auth, validation
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   ├── websocket/     # Socket.IO
│   │   └── index.js       # Entry point
│   ├── prisma/
│   │   └── schema.prisma  # Database schema
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API calls
│   │   ├── store/       # State management
│   │   └── App.jsx      # Main app
│   └── package.json
├── docker/
│   ├── docker-compose.yml
│   ├── Dockerfile.backend
│   └── Dockerfile.frontend
├── .env.example
└── README.md
```

## License

MIT
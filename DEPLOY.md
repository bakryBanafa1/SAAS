# WhatsApp SaaS Platform - Coolify Deployment Guide

## متطلبات النشر

### 1. إعداد Coolify
- سيرفر Coolify مُعد ومُشغّل
- Docker و Docker Compose على السيرفر
- Git repository مُعد

### 2. المتغيرات البيئية المطلوبة

| المتغير | الوصف | مثال |
|---------|-------|------|
| `JWT_SECRET` | مفتاح JWT للأمان | `super-secure-key-32chars` |
| `JWT_REFRESH_SECRET` | مفتاح تجديد JWT | `refresh-secret-key` |
| `EVOLUTION_API_URL` | رابط Evolution API | `https://evo-xxx.futurebot.site` |
| `EVOLUTION_API_KEY` | مفتاح Evolution API | `sCmF6UUoamVe...` |
| `OPENAI_API_KEY` | مفتاح OpenAI | `sk-...` |
| `ANTHROPIC_API_KEY` | مفتاح Claude | `sk-ant-...` |
| `FRONTEND_URL` | رابط التطبيق | `https://whatsapp.your-domain.com` |
| `WEBHOOK_BASE_URL` | رابط عام للـ webhook | `https://whatsapp-api.your-domain.com` |

---

## خطوات النشر

### الطريقة الأولى: Git Repository (موصى بها)

#### 1. رفع المشروع إلى Git
```bash
cd D:\9router
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/whatsapp-saas.git
git push -u origin main
```

#### 2. إنشاء التطبيق في Coolify

**Backend:**
1. اذهب إلى **Applications** > **New Application**
2. اختر **Git Repository**
3. ربط GitHub/GitLab
4. اختر المستودع
5. الإعدادات:
   - **Build Pack**: Nixpacks
   - **Port**: 3000
   - **Start Command**: `node src/index.js`
6. أضف المتغيرات البيئية:
   - `DATABASE_URL`: `file:./data/whatsapp.db`
   - `NODE_ENV`: `production`
   - `PORT`: `3000`
   - باقي المتغيرات من الجدول أعلاه
7. أضف Persistent Storage:
   - `/app/data` - لقاعدة البيانات
   - `/app/uploads` - للملفات
8. اضغط **Deploy**

**Frontend:**
1. اذهب إلى **Applications** > **New Application**
2. اختر **Git Repository**
3. الإعدادات:
   - **Build Pack**: Nixpacks (Node)
   - **Port**: 80
   - **Start Command**: `npm run start` أو serve
4. المتغيرات البيئية:
   - `VITE_API_URL`: `/api`
5. أضف Public Port: 8080
6. اضغط **Deploy**

#### 3. إعداد الدومين
1. اذهب إلى **Domains** في كل تطبيق
2. أضف الدومين:
   - Backend: `api.whatsapp.your-domain.com`
   - Frontend: `whatsapp.your-domain.com`

---

### الطريقة الثانية: Docker Compose

#### 1. رفع الملفات
ارفع هذه الملفات إلى Coolify:
```
9router/
├── docker-compose.yml
├── backend/
│   └── Dockerfile
└── frontend/
    ├── Dockerfile
    └── nginx.conf
```

#### 2. إنشاء Docker Compose Application
1. **Applications** > **New Application**
2. اختر **Docker Compose**
3. ارفع `docker-compose.yml`
4. أضف المتغيرات البيئية
5. اضغط **Deploy**

---

## إعداد الدومين والسكول (SSL)

### 1. إعداد DNS
أضف سجلات DNS:
```
A    api.whatsapp    →  YOUR_SERVER_IP
A    whatsapp        →  YOUR_SERVER_IP
```

### 2. طلب شهادة SSL
في Coolify:
1. اذهب إلى **Domains** > **SSL**
2. اضغط **Let's Encrypt**
3. اختر الدومين

---

## بعد النشر

### 1. تشغيل migrations
```bash
# في Coolify Terminal أو SSH
npx prisma db push
npx prisma generate
```

### 2. إنشاء مستخدم Admin
```bash
node prisma/seed.js
```

### 3. اختبار التطبيق
1. افتح `https://whatsapp.your-domain.com`
2. سجل دخول
3. أنشئ Instance جديد
4. امسح QR Code
5. أرسل رسالة تجريبية

---

## ملفات Docker

### docker-compose.yml
```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=file:./data/whatsapp.db
    volumes:
      - whatsapp-data:/app/data
      - whatsapp-uploads:/app/uploads
    healthcheck:
      test: ["CMD", "wget", "--spider", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s

  frontend:
    build: ./frontend
    ports:
      - "8080:80"

volumes:
  whatsapp-data:
  whatsapp-uploads:
```

### backend/Dockerfile
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY prisma ./prisma/
RUN npx prisma generate
COPY . .
RUN mkdir -p /app/data /app/uploads
EXPOSE 3000
CMD ["node", "src/index.js"]
```

### frontend/Dockerfile
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## حل المشاكل الشائعة

### Container لا يبدأ
```bash
docker logs whatsapp-backend
```

### خطأ في قاعدة البيانات
```bash
docker exec -it whatsapp-backend npx prisma db push
```

### Webhook لا يستقبل
- تأكد أن `WEBHOOK_BASE_URL` عام
- تأكد من DNS
- تأكد من Firewall

### Certificate SSL خطأ
- انتظر few minutes للشهادة
- أو استخدم Cloudflare كـ proxy

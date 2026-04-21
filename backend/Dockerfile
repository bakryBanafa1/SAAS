# Backend Dockerfile
FROM node:20

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma/
RUN npx prisma generate

COPY . .

RUN mkdir -p /app/data /app/uploads

EXPOSE 3000

CMD ["node", "src/index.js"]
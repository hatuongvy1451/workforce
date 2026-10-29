FROM node:22

WORKDIR /app

# 1. Copy package files trước
COPY package*.json ./
RUN npm install

# 2. Copy source code
COPY . .

# 3. Build NestJS
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/main.js"]

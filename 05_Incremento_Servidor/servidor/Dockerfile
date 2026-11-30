FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --ignore-scripts --omit=optional
COPY . .
RUN npm run build
ENV NODE_ENV=production TZ=America/Mexico_City
EXPOSE 3000
CMD ["node", "dist/src/main.js"]

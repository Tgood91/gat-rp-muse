FROM node:24-alpine
WORKDIR /app
COPY . .
RUN npm install && npm run build
EXPOSE 8787
CMD ["node","dist/index.js"]

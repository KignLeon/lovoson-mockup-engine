FROM node:24-alpine

WORKDIR /app
COPY . .

ENV NODE_ENV=production
ENV PORT=3847
EXPOSE 3847

CMD ["node", "server.js"]

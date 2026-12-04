FROM node:24-alpine

WORKDIR /app

COPY package.json server.js ./
COPY lib ./lib
COPY templates ./templates

RUN mkdir -p /app/data/mockups

ENV NODE_ENV=production
ENV PORT=3847
ENV DATA_DIR=/app/data/mockups

EXPOSE 3847

CMD ["node", "server.js"]

FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src/ ./src/
COPY config/ ./config/
COPY migrations/ ./migrations/
COPY server.js ./
COPY english/ ./english/
COPY math/ ./math/
COPY public/ ./public/
RUN mkdir .data .generated && chown node:node .data .generated
USER node
ENV STUDY_CONTAINER=1
EXPOSE 3000
CMD ["node", "server.js"]

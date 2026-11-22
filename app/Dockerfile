FROM node:latest

WORKDIR /app
COPY . .
RUN npm install

ENV NODE_ENV=production
ENV JWT_SECRET=slotbook-prod-secret-2024
EXPOSE 3001

CMD ["npm", "run", "dev:server"]

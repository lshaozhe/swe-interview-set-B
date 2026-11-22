# INTERVIEWER-ANNOTATION-START
# [CL-04 · T1 · delivery] Image uses node:latest, runs as root, installs dev dependencies, copies the whole context (including .env) and starts the watch-mode dev server in production.
#     Look near: CMD ["npm", "run", "dev:server"]
# INTERVIEWER-ANNOTATION-END
FROM node:latest

WORKDIR /app
COPY . .
RUN npm install

ENV NODE_ENV=production
ENV JWT_SECRET=slotbook-prod-secret-2024
EXPOSE 3001

CMD ["npm", "run", "dev:server"]

FROM node:24
WORKDIR /usr/local/app/backend
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
ENV DATABASE_PATH=./database/mosca.db
ENV FRONTEND_ORIGIN=http://localhost:8080
ENV PORT=3000
EXPOSE 3000
CMD ["npm", "start"]

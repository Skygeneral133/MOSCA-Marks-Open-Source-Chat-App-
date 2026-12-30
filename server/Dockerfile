FROM node:24
WORKDIR /usr/local/app/backend
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]

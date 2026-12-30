FROM node:24 AS build
WORKDIR /usr/local/app/frontend
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_BACKEND_URL=http://localhost:3000
RUN npm run build

FROM nginx:stable AS stage2
COPY --from=build /usr/local/app/frontend/dist /usr/share/nginx/html
EXPOSE 80
# build stage
FROM node:22 AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# vite bakes env vars in at build time, so the app insights
# connection string has to be passed in as a build arg
ARG VITE_APPINSIGHTS_CONNECTION_STRING
ENV VITE_APPINSIGHTS_CONNECTION_STRING=$VITE_APPINSIGHTS_CONNECTION_STRING

RUN npm run build

# production stage
FROM nginx:1.27-alpine

# copy built files from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# copy nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

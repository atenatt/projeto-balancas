FROM node:20-alpine
WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install

COPY . .
RUN mkdir -p data

EXPOSE 3001
CMD ["node", "server.js"]
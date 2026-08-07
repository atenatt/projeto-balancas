FROM node:20-alpine
WORKDIR /usr/src/app

# Instala o pacote de ping (iputils) para o recurso "Verificar Conexão"
RUN apk add --no-cache iputils

COPY package*.json ./
RUN npm install

COPY . .
RUN mkdir -p data

EXPOSE 3001
CMD ["node", "server.js"]

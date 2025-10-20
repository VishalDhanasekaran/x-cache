FROM node:19-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --production

COPY . .

RUN chmod +x index.js

EXPOSE 3000

CMD ["node", "index.js"]

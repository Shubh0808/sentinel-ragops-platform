FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY tests ./tests
RUN npm test
EXPOSE 8080
CMD ["npm", "start"]

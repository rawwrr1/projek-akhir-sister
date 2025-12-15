# backend-api/Dockerfile
FROM node:18-alpine 

WORKDIR /usr/src/app

# Salin file package.json dan package-lock.json
COPY package*.json ./

# Instal dependencies
RUN npm install

# Salin kode aplikasi (index.js)
COPY . .

# Expose port di dalam container. Kita set ke 3000
EXPOSE 3000 

# Perintah untuk menjalankan aplikasi
CMD [ "node", "index.js" ]
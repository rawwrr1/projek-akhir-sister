# nginx/Dockerfile

# Gunakan image Nginx resmi
FROM nginx:stable-alpine

# Hapus file konfigurasi default Nginx
RUN rm /etc/nginx/conf.d/default.conf

# Salin file konfigurasi kustom Anda ke dalam container
COPY conf/default.conf /etc/nginx/conf.d/
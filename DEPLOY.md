# Deploying the portfolio

The site is plain static files served by nginx. It runs alongside other sites on the same server without
touching them: it has its own folder, its own nginx site file and its own certificate.

Replace `example.com` with the real domain throughout.

## 1. Point the domain at the server

At the domain registrar, add DNS records:

| Type | Name | Value |
|------|------|-------|
| A    | @    | `<server IP>` |
| A    | www  | `<server IP>` |

Wait until `nslookup example.com` returns the server IP.

## 2. Build

On your own computer:

```bash
python build.py https://example.com
```

This writes the finished site to `dist/`.

## 3. Upload

```bash
ssh <server> "mkdir -p /var/www/portfolio"
scp -r dist/* <server>:/var/www/portfolio/
ssh <server> "chown -R www-data:www-data /var/www/portfolio && find /var/www/portfolio -type d -exec chmod 755 {} + && find /var/www/portfolio -type f -exec chmod 644 {} +"
```

## 4. nginx (first time only)

```bash
scp deploy/nginx-portfolio.conf <server>:/etc/nginx/sites-available/portfolio
ssh <server>
sed -i 's/example.com/<your-domain>/g' /etc/nginx/sites-available/portfolio
ln -s /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/portfolio
nginx -t && systemctl reload nginx
certbot --nginx -d example.com -d www.example.com --redirect
```

## 5. Check

```bash
curl -I https://example.com/                 # 200
curl -I http://example.com/                  # 301 to https
curl -I https://example.com/nope             # 404
curl -I https://example.com/assets/css/style.css   # Cache-Control: max-age=2592000
```

## Updating later

Edit files in `src/`, run the build again (step 2) and upload (step 3). nginx needs no reload for content
changes. Browsers cache files under `/assets/` for 30 days, so give a changed CSS, JS or image file a new
name, or the old version may keep showing for returning visitors.

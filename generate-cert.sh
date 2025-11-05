#!/bin/bash

# Generate self-signed SSL certificate for local/LAN use
# This creates a certificate valid for 365 days

echo "🔐 Generating SSL certificate for HTTPS..."

# Detect local IP address
LOCAL_IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | head -1)
if [ -z "$LOCAL_IP" ]; then
  LOCAL_IP="192.168.1.9"  # Fallback
fi

echo "   Detected IP: $LOCAL_IP"

# Create certs directory if it doesn't exist
mkdir -p certs

# Generate private key
openssl genrsa -out certs/server.key 2048

# Generate certificate signing request
openssl req -new -key certs/server.key -out certs/server.csr -subj "/C=US/ST=State/L=City/O=Office Chat/CN=$LOCAL_IP"

# Generate self-signed certificate (valid for 365 days)
openssl x509 -req -days 365 -in certs/server.csr -signkey certs/server.key -out certs/server.crt -extensions v3_req -extfile <(
cat <<EOF
[v3_req]
subjectAltName = @alt_names
[alt_names]
DNS.1 = localhost
DNS.2 = $LOCAL_IP
IP.1 = 127.0.0.1
IP.2 = $LOCAL_IP
EOF
)

# Clean up CSR
rm certs/server.csr

echo "✅ SSL certificate generated successfully!"
echo "   Certificate: certs/server.crt"
echo "   Private Key: certs/server.key"
echo "   Valid for: localhost and $LOCAL_IP"
echo ""
echo "⚠️  Note: You may see a browser warning about self-signed certificates."
echo "   This is normal for local/LAN use. Click 'Advanced' and 'Proceed' to continue."


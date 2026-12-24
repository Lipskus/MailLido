FROM certbot/dns-cloudflare@sha256:bdc6f1fc86e60a534cafb5720b507b1534445662b900e8265a1fb293bd5d97fc
WORKDIR /agent
COPY *.py ./
RUN mkdir -p /state /certificates && chown -R 101:101 /state /certificates
USER 101:101
ENTRYPOINT ["python", "/agent/server.py"]
CMD ["--policy", "/run/secrets/certificate-policy"]

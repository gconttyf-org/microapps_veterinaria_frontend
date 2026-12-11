FROM mcr.microsoft.com/devcontainers/typescript-node:5-26-trixie

RUN rm -f /etc/apt/sources.list.d/yarn.list \
    && apt-get update \
    && apt-get install -y tzdata wget curl netbase libatomic1 \
    && rm -rf /var/lib/apt/lists/*

# Establecer la zona horaria de Lima, Perú
ENV TZ=America/Lima

# Opcional: Verificar la zona horaria establecida
RUN echo $TZ && date

# Opcional: Fijar exactamente Node 26.15.0 si la imagen trae otra subversión
RUN su node -c "source /usr/local/share/nvm/nvm.sh && nvm install 26.15.0 && nvm alias default 26.15.0"

# Antigravity CLI (binario 'agy')
RUN su node -c "curl -fsSL https://antigravity.google/cli/install.sh | bash"
ENV PATH="/home/node/.local/bin:${PATH}"

WORKDIR /app

ENV DEVCONTAINER=true



# Comandos habituales en React + Vite:
# npm run dev
# npm run build
# agy -c --dangerously-skip-permissions

# en vite.config.ts considera esta configuracion para que puedas visualizar en localhost fuera de docker
# TypeScript
# export default defineConfig({
#   plugins: [react()],
#   server: {
#     host: true,
#     port: 5173,
#   },
# });

# React Router
# npm install react-router axios

# Tailwind CSS v4 (integración oficial con Vite)
# npm install tailwindcss @tailwindcss/vite
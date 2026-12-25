# FROM node 24.24.0-bookworm-slim
FROM node@sha256:57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202

WORKDIR /home/root/tornado-cli

COPY package.json package-lock.json .npmrc ./

# Install scripts are not needed: native modules are optional, the executable uses their JS fallbacks
RUN npm ci --ignore-scripts

COPY . .

# File modes get into the executable and depend on the system the repository was checked out on
RUN find . -path ./node_modules -prune -o -type f -exec chmod 644 {} + -o -type d -exec chmod 755 {} +

RUN node scripts/createDeterministicExecutable.js

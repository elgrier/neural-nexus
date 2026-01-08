# Use the official Node.js 20 image as the base image
FROM node:20-slim

# Set the working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json first to leverage Docker cache
COPY package*.json ./

# Install dependencies (only production ones)
RUN npm install --production

# Copy the rest of the application code
COPY . .

# Set environment variable for the port (Cloud Run defaults to 8080)
ENV PORT=8080

# Expose the port
EXPOSE 8080

# Start the application
CMD [ "node", "server.js" ]

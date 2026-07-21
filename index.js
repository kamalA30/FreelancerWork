const express = require('express');
const http = require('http');
const swaggerJsDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");
const raun = require('./routes/index');

const app = express();
const server = http.createServer(app);

app.use(express.json());

// Swagger config
const swaggerOptions = {
  swaggerDefinition: {
    openapi: "3.0.0",
    info: {
      title: "FreelancerWork API",
      version: "1.0.0",
      description: "API Documentation"
    },
    servers: [
      {
        url: process.env.BASE_URL || "http://localhost:3000"
      }
    ]
  },
  apis: ["./routes/*.js"],
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Load routes
raun(app);

// ✅ Docker & Production friendly
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

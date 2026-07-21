const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

app.post("/signup", async (req, res) => {
  try {
    const response = await axios.post(
      "https://api.mohammedzomlot.dev/user/signup",
      {
        email: "k1pvlacbc@gamail.com",
        password: "P@ssw0rd123!",
        username: "k0lmal807",
        name: "kamal alhadadd",
        WatchCost: 10
      },
      {
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    res.status(200).json({
      success: true,
      data: response.data
    });
  } catch (error) {
    console.error(error.response?.data || error.message);

    res.status(error.response?.status || 500).json({
      success: false,
      message: error.response?.data || error.message
    });
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});

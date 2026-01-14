const express = require("express");
const cors = require("cors");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand, ScanCommand } = require("@aws-sdk/lib-dynamodb");

const app = express();
const PORT = 3000;
const TABLE_NAME = "Users";

/* ✅ CORS */
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));

app.use(express.json());

/* ✅ DynamoDB client */
const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "us-west-1"
});
const ddb = DynamoDBDocumentClient.from(client);

/* ✅ Health check */
app.get("/health", (req, res) => {
  res.send("OK");
});

/* ✅ Create user */
app.post("/api/students", async (req, res) => {
  const user = req.body;

  if (!user.userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  try {
    await ddb.send(new PutCommand({
      TableName: TABLE_NAME,
      Item: user
    }));
    res.json({ message: "User saved successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ✅ Get users */
app.get("/api/students", async (req, res) => {
  try {
    const data = await ddb.send(new ScanCommand({
      TableName: TABLE_NAME
    }));
    res.json(data.Items || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ✅ OPTIONS preflight */
app.options("*", cors());

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
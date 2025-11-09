import express from "express";
import { SpeechClient } from "@google-cloud/speech";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json({ limit: "50mb" })); // we'll send base64 in JSON
const client = new SpeechClient();

app.post("/stt", async (req, res) => {
  try {
    const { audioContentB64, languageCode = "en-US" } = req.body;
    const [resp] = await client.recognize({
      config: {
        encoding: "WEBM_OPUS",           // matches browser recording
        languageCode,
        enableAutomaticPunctuation: true
      },
      audio: { content: audioContentB64 }
    });
    const text =
      resp.results?.map(r => r.alternatives?.[0]?.transcript || "")
          .join(" ").trim() || "";
    res.json({ text });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(8080, () => console.log("STT sync server on :8080"));

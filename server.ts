import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const port = 3001;

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.use(cors());
app.use(express.json({ limit: "15mb" }));

app.post("/analyze", async (req, res) => {
  try {
    const { image } = req.body;

    if (!image || typeof image !== "string") {
      res.status(400).json({ error: "Bildet mangler." });
      return;
    }

    if (!image.startsWith("data:image/")) {
      res.status(400).json({ error: "Ugyldig bildefil." });
      return;
    }

    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: [
                "Analyser bildet for synlige avvik eller skader.",
                "",
                "Svar kun med gyldig JSON i dette formatet:",
                "{",
                '  "title": "Kort navn på avviket",',
                '  "description": "Beskrivelse av det som er synlig",',
                '  "category": "Kategori",',
                '  "severity": "Lav, Middels eller Høy"',
                "}",
                "",
                "Hvis du ikke ser et tydelig avvik, si det i beskrivelsen.",
                "Ikke finn på skader som ikke kan sees i bildet.",
                "Vurder alvorlighetsgrad forsiktig.",
              ].join("\n"),
            },
            {
              type: "input_image",
              image_url: image,
              detail: "high",
            },
          ],
        },
      ],
    });

    const text = response.output_text;

    const jsonText = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const result = JSON.parse(jsonText);

    res.json(result);
  } catch (error) {
    console.error("Analysefeil:", error);

    res.status(500).json({
      error: "Kunne ikke analysere bildet. Prøv igjen.",
    });
  }
});

app.listen(port, () => {
  console.log(`AvvikSmart backend kjører på http://localhost:${port}`);
});

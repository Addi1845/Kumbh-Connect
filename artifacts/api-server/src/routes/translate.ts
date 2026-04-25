import { Router, type IRouter } from "express";
import { translateText } from "../lib/gemini";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

router.post("/translate", requireAuth, async (req, res) => {
  const text = String(req.body?.text || "");
  const targetLang = String(req.body?.targetLang || "en") as "hi" | "mr" | "en";
  if (!text) {
    res.status(400).json({ error: "text required" });
    return;
  }
  if (!["hi", "mr", "en"].includes(targetLang)) {
    res.status(400).json({ error: "Invalid targetLang" });
    return;
  }
  const translated = await translateText(text, targetLang);
  res.json({ translated, targetLang });
});

export default router;

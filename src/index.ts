import express, { Request, Response, NextFunction } from "express";
import axios from "axios";
import cookieParser from "cookie-parser";

const app = express();
app.use(express.json());
app.use(cookieParser());

const PORT = 3001;

app.post("/submit-speed", (req: Request, res: Response) => {
  const { speed } = req.body;
  if (!speed)
    return res.status(400).json({ error: "Typing speed is required" });
  if (speed >= 80) {
    res.cookie("canSwap", "true", {
      httpOnly: true,
      sameSite: "strict",
      secure: false,
    });
    return res.json({ success: true, message: "Access granted to swap page" });
  } else {
    return res.json({ success: false, message: "Speed too low" });
  }
});

app.post("/clear-cookie", (req: Request, res: Response) => {
  res.clearCookie("canSwap");
  res.json({ success: true, message: "Cookie cleared" });
});

function requireSwapAccess(req: Request, res: Response, next: NextFunction) {
  if (req.cookies.canSwap === "true") return next();
  return res.status(403).json({ error: "Access denied. Type faster 🚀" });
}

app.get("/swap", requireSwapAccess, async (req: Request, res: Response) => {
  try {
    const params = new URLSearchParams({
      sellToken: "MONAD",
      buyToken: "USDT",
      sellAmount: "1000000000000000000",
    });
    const { data } = await axios.get(
      `https://api.0x.org/swap/v1/quote?${params.toString()}`
    );
    return res.json({ quote: data });
  } catch (error: any) {
    console.error(error.response?.data || error.message);
    return res.status(500).json({ error: "Failed to fetch swap quote" });
  }
});

app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);

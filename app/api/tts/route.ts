import { NextRequest, NextResponse } from "next/server";

// Using Web Speech API on client side is better for dialect detection
// This endpoint provides dialect detection hints
export async function POST(req: NextRequest) {
  try {
    const { text, language } = await req.json();

    // Detect dialect from text
    const dialect = detectDialect(text, language);

    return NextResponse.json({ dialect, text });
  } catch (error) {
    console.error("TTS API error:", error);
    return NextResponse.json({ error: "TTS error" }, { status: 500 });
  }
}

function detectDialect(text: string, language: string): string {
  if (language === "en") return "en-US";

  // Saudi Arabic markers
  const saudiMarkers = [
    "وش", "ايش", "كيفك", "شلونك", "وين", "ليش", "زين", "عاد", "بعدين",
    "يبغى", "ابغى", "تبغى", "ماشي", "صح", "اوكي", "هلا", "والله",
    "يعني", "اهلين", "مرحبا", "شكراً", "ثانكس"
  ];

  // Egyptian Arabic markers
  const egyptianMarkers = [
    "ازيك", "عامل", "إيه", "فين", "ليه", "مش", "كده", "بقى", "يعني",
    "طب", "يلا", "خلاص", "تمام", "معلش", "ماشي", "اهو", "ده", "دي"
  ];

  // Gulf Arabic markers
  const gulfMarkers = [
    "شلونك", "شخبارك", "هلا", "والله", "زين", "عاد", "يبي", "ابي",
    "وايد", "شوي", "بعدين", "الحين", "ماكو", "اكو"
  ];

  const lowerText = text.toLowerCase();

  let saudiScore = 0;
  let egyptianScore = 0;
  let gulfScore = 0;

  saudiMarkers.forEach(m => { if (lowerText.includes(m)) saudiScore++; });
  egyptianMarkers.forEach(m => { if (lowerText.includes(m)) egyptianScore++; });
  gulfMarkers.forEach(m => { if (lowerText.includes(m)) gulfScore++; });

  if (egyptianScore > saudiScore && egyptianScore > gulfScore) return "ar-EG";
  if (gulfScore > saudiScore) return "ar-KW";

  // Default to Saudi Arabic
  return "ar-SA";
}

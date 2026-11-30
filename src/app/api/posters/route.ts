import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const DATA_FILE = path.join(process.cwd(), "src/data/posters.json");
const PS_FILE = path.join(process.cwd(), "src/data/problemStatements.json");
const POSTERS_DIR = path.join(process.cwd(), "public/posters");

interface PosterEntry {
  id: string;
  psNumber: number;
  title: string;
  themeId: string;
  themeTitle: string;
  posterUrl: string;
  fileName: string;
  isPlaceholder: boolean;
  updatedAt: string | null;
}

function ensurePostersDir() {
  if (!fs.existsSync(POSTERS_DIR)) {
    fs.mkdirSync(POSTERS_DIR, { recursive: true });
  }
}

function getPostersData(): PosterEntry[] {
  ensurePostersDir();
  if (fs.existsSync(DATA_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
      if (Array.isArray(data) && data.length > 0) {
        return data;
      }
    } catch (e) {
      console.error("Error reading posters.json:", e);
    }
  }

  // Fallback: generate from problemStatements.json
  const problemStatements = JSON.parse(fs.readFileSync(PS_FILE, "utf8"));
  const list: PosterEntry[] = problemStatements.map((ps: any) => {
    const id = ps.id;
    const jpg = path.join(POSTERS_DIR, `${id}.jpg`);
    const png = path.join(POSTERS_DIR, `${id}.png`);
    const svg = path.join(POSTERS_DIR, `${id}.svg`);

    let chosen = `${id}.svg`;
    let isPlaceholder = true;

    if (fs.existsSync(jpg)) {
      chosen = `${id}.jpg`;
      isPlaceholder = false;
    } else if (fs.existsSync(png)) {
      chosen = `${id}.png`;
      isPlaceholder = false;
    } else if (fs.existsSync(svg)) {
      chosen = `${id}.svg`;
      isPlaceholder = true;
    }

    return {
      id,
      psNumber: ps.psNumber,
      title: ps.title,
      themeId: ps.themeId,
      themeTitle: ps.themeTitle,
      posterUrl: `/posters/${chosen}`,
      fileName: chosen,
      isPlaceholder,
      updatedAt: isPlaceholder ? null : new Date().toISOString(),
    };
  });

  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), "utf8");
  } catch (e) {
    console.error("Error writing initial posters.json:", e);
  }

  return list;
}

// GET /api/posters -> returns all poster records
export async function GET() {
  try {
    const posters = getPostersData();
    return NextResponse.json({ success: true, posters });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load posters" },
      { status: 500 }
    );
  }
}

// POST /api/posters -> upload a poster for a specific PS
export async function POST(req: NextRequest) {
  try {
    ensurePostersDir();
    const formData = await req.formData();
    const psIdRaw = formData.get("psId");
    const file = formData.get("file");

    if (!psIdRaw || typeof psIdRaw !== "string") {
      return NextResponse.json(
        { success: false, error: "Missing or invalid psId parameter" },
        { status: 400 }
      );
    }

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { success: false, error: "Missing or invalid file" },
        { status: 400 }
      );
    }

    const psId = psIdRaw.trim().toUpperCase();

    // Check valid PS ID
    const posters = getPostersData();
    const index = posters.findIndex((p) => p.id.toUpperCase() === psId);
    if (index === -1) {
      return NextResponse.json(
        { success: false, error: `Problem Statement ${psId} not found` },
        { status: 404 }
      );
    }

    const originalName = (file as File).name || "poster.jpg";
    let ext = path.extname(originalName).toLowerCase();
    if (!ext || ext === ".") ext = ".jpg";

    const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp", ".svg", ".pdf"];
    if (!allowedExtensions.includes(ext)) {
      return NextResponse.json(
        {
          success: false,
          error: `Unsupported file type (${ext}). Allowed: JPG, PNG, WEBP, SVG, PDF`,
        },
        { status: 400 }
      );
    }

    const fileName = `${psId}${ext}`;
    const destinationPath = path.join(POSTERS_DIR, fileName);

    const arrayBuffer = await (file as File).arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(destinationPath, buffer);

    // Update posters.json
    posters[index] = {
      ...posters[index],
      posterUrl: `/posters/${fileName}`,
      fileName,
      isPlaceholder: false,
      updatedAt: new Date().toISOString(),
    };

    fs.writeFileSync(DATA_FILE, JSON.stringify(posters, null, 2), "utf8");

    return NextResponse.json({
      success: true,
      message: `Poster uploaded successfully for ${psId}`,
      poster: posters[index],
    });
  } catch (err: any) {
    console.error("POST /api/posters error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to upload poster" },
      { status: 500 }
    );
  }
}

// DELETE /api/posters -> reset poster to default SVG placeholder
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const psIdParam = searchParams.get("psId");

    if (!psIdParam) {
      return NextResponse.json(
        { success: false, error: "Missing psId query parameter" },
        { status: 400 }
      );
    }

    const psId = psIdParam.trim().toUpperCase();
    const posters = getPostersData();
    const index = posters.findIndex((p) => p.id.toUpperCase() === psId);

    if (index === -1) {
      return NextResponse.json(
        { success: false, error: `Problem statement ${psId} not found` },
        { status: 404 }
      );
    }

    const currentFile = posters[index].fileName;
    // Don't delete the svg placeholder
    if (!currentFile.endsWith(".svg")) {
      const filePath = path.join(POSTERS_DIR, currentFile);
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (e) {
          console.warn("Could not delete previous file:", e);
        }
      }
    }

    const placeholderName = `${psId}.svg`;
    posters[index] = {
      ...posters[index],
      posterUrl: `/posters/${placeholderName}`,
      fileName: placeholderName,
      isPlaceholder: true,
      updatedAt: null,
    };

    fs.writeFileSync(DATA_FILE, JSON.stringify(posters, null, 2), "utf8");

    return NextResponse.json({
      success: true,
      message: `Reset poster for ${psId} to default placeholder`,
      poster: posters[index],
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to reset poster" },
      { status: 500 }
    );
  }
}

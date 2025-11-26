import { NextRequest } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const ASSET_MAP: Record<string, string> = {
  "react.production.min.js": "react/umd/react.production.min.js",
  "react-dom.production.min.js": "react-dom/umd/react-dom.production.min.js",
  "Recharts.js": "recharts/umd/Recharts.js",
  "babel.min.js": "@babel/standalone/babel.min.js",
};

export async function GET(
  _request: NextRequest,
  { params }: { params: { file: string } },
) {
  const fileName = params.file;
  const relative = ASSET_MAP[fileName];

  if (!relative) {
    return new Response("Not found", { status: 404 });
  }

  const absolutePath = path.join(process.cwd(), "node_modules", relative);

  try {
    const fileBuffer = await fs.readFile(absolutePath);
    return new Response(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (error) {
    console.error("Failed to read asset:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}



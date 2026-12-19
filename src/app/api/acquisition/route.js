import { NextResponse } from "next/server";
import { appendFile, mkdir } from "fs/promises";
import path from "path";
import { knownRegex } from "@/../const/knownRegex";
import {
  formatUsd,
  getAskingPriceUsd,
  parseUsdInput,
} from "@/app/lib/salePrice";
import {
  createAcquisitionLeadInNotion,
  isAcquisitionNotionConfigured,
} from "@/app/lib/notionAcquisition";

const LINKEDIN_PATTERN =
  /^(https?:\/\/)?(www\.)?linkedin\.com\/(in|company)\/[A-Za-z0-9\-._%]+\/?$/i;

function clean(value, max) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

async function appendLocalLead(entry) {
  const dir = path.join(process.cwd(), "data");
  await mkdir(dir, { recursive: true });
  await appendFile(
    path.join(dir, "acquisition-leads.jsonl"),
    `${JSON.stringify(entry)}\n`,
    "utf8"
  );
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = clean(body.name, 80);
  const email = clean(body.email, 120).toLowerCase();
  const linkedin = clean(body.linkedin, 200);
  const note = clean(body.note, 1000);
  const offerUsd =
    typeof body.offerUsd === "number" && Number.isFinite(body.offerUsd)
      ? Math.round(body.offerUsd)
      : parseUsdInput(typeof body.offer === "string" ? body.offer : "");

  if (name.length < 2) {
    return NextResponse.json(
      { error: "Please enter your full name." },
      { status: 400 }
    );
  }
  if (!knownRegex.email.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email." },
      { status: 400 }
    );
  }
  if (!LINKEDIN_PATTERN.test(linkedin)) {
    return NextResponse.json(
      { error: "Please enter a LinkedIn profile URL." },
      { status: 400 }
    );
  }
  if (!offerUsd || offerUsd < 1) {
    return NextResponse.json(
      { error: "Please enter your offer in USD." },
      { status: 400 }
    );
  }

  const askingPriceUsd = getAskingPriceUsd();
  const entry = {
    askingPriceUsd,
    askingPriceLabel: formatUsd(askingPriceUsd),
    offerUsd,
    offerLabel: formatUsd(offerUsd),
    name,
    email,
    linkedin,
    note,
    createdAt: new Date().toISOString(),
  };

  try {
    if (isAcquisitionNotionConfigured()) {
      await createAcquisitionLeadInNotion(entry);
    } else if (process.env.NODE_ENV === "development") {
      await appendLocalLead(entry);
      console.warn(
        "NOTION_ACQUISITION_DATABASE_ID not set — saved to data/acquisition-leads.jsonl"
      );
    } else {
      console.error(
        "Acquisition Notion is not configured (NOTION_TOKEN / NOTION_ACQUISITION_DATABASE_ID)."
      );
      return NextResponse.json(
        { error: "Could not save your interest. Please try again." },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error("Failed to store acquisition interest:", error);
    return NextResponse.json(
      { error: "Could not save your interest. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, askingPriceUsd, offerUsd });
}
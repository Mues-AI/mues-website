const NOTION_VERSION = "2022-06-28";

const RICH_TEXT_CHUNK = 2000;

export function isAcquisitionNotionConfigured() {
  return Boolean(
    process.env.NOTION_TOKEN && process.env.NOTION_ACQUISITION_DATABASE_ID
  );
}

function richTextChunks(text) {
  if (!text) return [];
  const chunks = [];
  for (let i = 0; i < text.length; i += RICH_TEXT_CHUNK) {
    chunks.push({
      type: "text",
      text: { content: text.slice(i, i + RICH_TEXT_CHUNK) },
    });
  }
  return chunks;
}

function normalizeLinkedInUrl(url) {
  if (/^https?:\/\//i.test(url)) return url;
  return `https://${url}`;
}

export async function createAcquisitionLeadInNotion({
  name,
  email,
  linkedin,
  note,
  askingPriceUsd,
  askingPriceLabel,
  offerUsd,
  offerLabel,
  createdAt,
}) {
  const token = process.env.NOTION_TOKEN;
  const databaseId = process.env.NOTION_ACQUISITION_DATABASE_ID;

  const payload = {
    parent: { database_id: databaseId },
    properties: {
      Name: {
        title: [{ type: "text", text: { content: name.slice(0, RICH_TEXT_CHUNK) } }],
      },
      Email: { email },
      LinkedIn: { url: normalizeLinkedInUrl(linkedin) },
      Note: { rich_text: richTextChunks(note) },
      "Asking price": {
        rich_text: [
          { type: "text", text: { content: askingPriceLabel.slice(0, RICH_TEXT_CHUNK) } },
        ],
      },
      "Asking price (USD)": { number: askingPriceUsd },
      Offer: {
        rich_text: [
          {
            type: "text",
            text: { content: (offerLabel || "").slice(0, RICH_TEXT_CHUNK) },
          },
        ],
      },
      "Offer (USD)": { number: offerUsd ?? null },
      "Created at": { date: { start: createdAt } },
      Status: { select: { name: "New" } },
    },
  };

  const response = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "Notion-Version": NOTION_VERSION,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("Notion acquisition create error:", response.status, errorData);
    throw new Error("Failed to save acquisition interest to Notion.");
  }

  return response.json();
}
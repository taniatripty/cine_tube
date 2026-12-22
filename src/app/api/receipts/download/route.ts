import { cookies } from "next/headers"

const isAllowedReceiptUrl = (url: URL): boolean =>
  url.protocol === "https:" &&
  url.hostname === "res.cloudinary.com" &&
  !url.username &&
  !url.password &&
  !url.port &&
  /^\/[^/]+\/image\/upload\//i.test(url.pathname) &&
  /\/cine-tube\/pdfs\//i.test(url.pathname) &&
  url.pathname.toLowerCase().endsWith(".pdf")

export async function GET(request: Request) {
  const cookieStore = await cookies()
  if (!cookieStore.get("accessToken")?.value) {
    return new Response("Authentication required", { status: 401 })
  }

  const receiptUrlParam = new URL(request.url).searchParams.get("url")
  if (!receiptUrlParam) {
    return new Response("A receipt URL is required", { status: 400 })
  }

  let receiptUrl: URL
  try {
    receiptUrl = new URL(receiptUrlParam)
  } catch {
    return new Response("Invalid receipt URL", { status: 400 })
  }

  if (!isAllowedReceiptUrl(receiptUrl)) {
    return new Response("Unsupported receipt URL", { status: 400 })
  }

  let receiptResponse: Response
  try {
    receiptResponse = await fetch(receiptUrl, {
      cache: "no-store",
      redirect: "error",
    })
  } catch (error) {
    console.error("Failed to download subscription receipt:", error)
    return new Response("Could not retrieve the receipt", { status: 502 })
  }

  const contentType = receiptResponse.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase()

  if (
    !receiptResponse.ok ||
    !receiptResponse.body ||
    contentType !== "application/pdf"
  ) {
    return new Response("The receipt PDF could not be retrieved", {
      status: 502,
    })
  }

  const filename = (
    receiptUrl.pathname.split("/").pop() || "receipt.pdf"
  ).replace(/[^a-zA-Z0-9._-]/g, "_")

  return new Response(receiptResponse.body, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Type": "application/pdf",
      "X-Content-Type-Options": "nosniff",
    },
  })
}

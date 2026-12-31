import { generateSectionRss } from "@/utils/generateSectionRss";

export async function GET() {
  return generateSectionRss("eduba");
}

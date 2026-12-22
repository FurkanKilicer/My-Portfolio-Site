import { MESSAGES, PERSON, PATHS } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site";

export const dynamic = "force-static";

/** The whole site as plain text for language models (llmstxt.org), made from the same texts as the pages. */
export function GET() {
  const t = MESSAGES.en;
  const site = getSiteUrl();
  const text = [
    `# ${PERSON.name}`,
    `> ${t.contact.faq.items[0].answer}`,
    [
      `- Role: ${t.hero.role}`,
      `- Location: ${t.hero.location}`,
      `- Status: ${t.hero.availability}`,
      `- Email: ${PERSON.email}`,
    ].join("\n"),
    "## Links",
    [
      `- [Site, Turkish](${site}${PATHS.tr})`,
      `- [Site, English](${site}${PATHS.en})`,
      `- [LinkedIn](${PERSON.linkedin})`,
      `- [GitHub](${PERSON.github})`,
    ].join("\n"),
    "## Experience",
    ...t.experience.items.map((job) => `### ${job.role}, ${job.company}\n${job.period}, ${job.location}\n\n${job.overview}`),
    "## Expertise",
    t.expertise.groups.map((group) => `- ${group.title}: ${group.items.join(", ")}`).join("\n"),
    "## Projects",
    t.products.items
      // Confidential work stays a name
      .map((item) => `- ${item.name} (${item.period})${"overlay" in item ? "" : `: ${item.tagline}. ${item.stack.join(", ")}`}`)
      .join("\n"),
    "## Questions",
    ...t.contact.faq.items.map(({ question, answer }) => `### ${question}\n${answer}`),
  ].join("\n\n");

  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

// JSON-LD is rendered from this @jsonld slot in the root layout, outside MainLayout
// (which renders nothing on the server for most pages), so crawlers get it in the HTML.
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // "<" escaped so text from the database can't close the script tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\u003c") }}
    />
  );
}

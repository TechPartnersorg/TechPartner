import type { JsonLdObject } from "@/lib/seo-schema";

type JsonLdProps = {
  data: JsonLdObject | null | undefined;
};

export function JsonLd({ data }: JsonLdProps) {
  if (!data) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

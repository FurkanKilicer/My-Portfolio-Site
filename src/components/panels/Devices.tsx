import Image from "next/image";
import type { Messages } from "@/i18n/messages";

type Item = Messages["products"]["items"][number];

/** A project on a laptop, with its phone version in front when there is a picture of one. */
export function Devices({ item, wide = false, large = false }: { item: Item; wide?: boolean; large?: boolean }) {
  const web = "image" in item ? item.image : undefined;
  const mobile = "mobile" in item ? item.mobile : undefined;
  const secret = "overlay" in item ? item.overlay : undefined;
  const alt = large ? `${item.name}: ${item.tagline}` : "";
  const phone = !!(mobile || secret);
  // The big ones are what a page opens with, so they do not wait
  const loading = large || wide ? "eager" : "lazy";
  return (
    <div className={`devices ${phone ? "" : "is-solo"}`}>
      <div className="laptop">
        <div className="laptop-screen">
          {web ? (
            <Image
              src={web}
              alt={alt}
              fill
              loading={loading}
              sizes={large || wide ? "(min-width: 768px) 800px, 76vw" : "(min-width: 768px) 420px, 38vw"}
              className="object-cover object-top"
            />
          ) : (
            <span className="secret">{secret}</span>
          )}
        </div>
        <span aria-hidden className="laptop-base" />
      </div>
      {phone ? (
        <div className="phone">
          <div className="phone-screen">
            {mobile ? (
              <Image src={mobile} alt="" fill loading={loading} sizes={large || wide ? "240px" : "130px"} className="object-cover object-top" />
            ) : (
              <span className="secret" />
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

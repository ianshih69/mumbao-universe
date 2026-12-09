/** @jsxImportSource @/i18n */
import { VisitorPage } from "@/components/layout/VisitorPage";
import { useSearch } from "wouter";
import { contact, contactPhone, contactSocialLinks, contactMapHref, roomInquiryLinks } from "@/data/contact";
import { roomFromSearch } from "@/data/rooms";
import { currentLanguage } from "@/i18n/locale";
import { contactSeo } from "@/lib/publicPageSeo";

export default function Contact() {
  const { phone, phoneHref } = contactPhone();
  const room = roomFromSearch(useSearch());
  const inquiry = room && roomInquiryLinks(room, currentLanguage());
  const lineHref = inquiry?.line ?? contactSocialLinks.find(link => link.label === "LINE")!.href;
  return (
    <VisitorPage seo={contactSeo}>
      <header className={"visitor-contact-header"}>
        <p className={"visitor-eyebrow"}>STIME VILLA · CONTACT</p>
        <h1 className={"visitor-title"}>聯絡我們</h1>
        <p className={"visitor-brand"}>慢慢蒔光 STime Villa</p>
        {room && (
          <div className="mx-auto mt-6 max-w-md border-y border-[#dfd4c8] py-4 text-[#604631]">
            <p className="text-xl font-medium">{room.name}</p>
            <p className="mt-2 text-sm leading-6">詢問空房時，請告訴我們入住及退房日期、同行人數與孩子的年齡。來電時請告知房號。</p>
          </div>
        )}
      </header>
      <nav className={"visitor-socials"} aria-label="官方社群">
        {contactSocialLinks.map(link => (
          <a key={link.label} href={link.label === "LINE" ? lineHref : link.href} target="_blank" rel="noopener noreferrer">
            <img src={link.src} alt="" />
            <span>{link.label}</span>
          </a>
        ))}
      </nav>
      <dl className={"visitor-details"}>
        <div><dt>官方 LINE ID</dt><dd><a href={lineHref} target="_blank" rel="noopener noreferrer">{contact.lineId}</a></dd></div>
        <div><dt>聯絡電話</dt><dd><a href={phoneHref}>{phone}</a></dd></div>
        <div><dt>聯絡 Email</dt><dd><a href={inquiry?.email ?? `mailto:${contact.email}`}>{contact.email}</a></dd></div>
        <div><dt>民宿地址</dt><dd><span className={"visitor-address"}>{contact.address}</span><a className={"visitor-map"} href={contactMapHref} target="_blank" rel="noopener noreferrer">Google 地圖導航</a></dd></div>
      </dl>
    </VisitorPage>
  );
}

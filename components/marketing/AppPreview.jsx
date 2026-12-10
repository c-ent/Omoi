import Image from "next/image";

export default function AppPreview() {
  return (
    <div className="app_preview" data-ui>
      <div className="app_preview_bar" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <Image
        src="/assets/images/app-notes.webp"
        alt="Omoi app showing color-coded notes sorted by Urgent, Reading list, and Ideas"
        width={2560}
        height={1344}
        unoptimized
        className="app_preview_img"
      />
    </div>
  );
}

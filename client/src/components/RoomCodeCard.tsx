import { QRCodeSVG } from "qrcode.react";

export default function RoomCodeCard({ code }: { code: string }) {
  const joinUrl = `${window.location.origin}${window.location.pathname}#/join?code=${code}`;

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
      <p className="subtitle" style={{ margin: 0 }}>Scan to join, or go to this site and enter the code</p>
      <div className="qr-wrap">
        <QRCodeSVG value={joinUrl} size={168} />
      </div>
      <p className="room-code">{code}</p>
    </div>
  );
}

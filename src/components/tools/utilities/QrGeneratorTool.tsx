import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';
import { downloadText } from '../../../utils/fileHelpers';

type QrType = 'text' | 'wifi' | 'vcard';

export const QrGeneratorTool: React.FC = () => {
  const [qrType, setQrType] = useState<QrType>('text');
  const [textVal, setTextVal] = useState('https://github.com');
  const [wifiSsid, setWifiSsid] = useState('Ofis_WiFi');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiEnc, setWifiEnc] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [vcName, setVcName] = useState('Ahmet Yılmaz');
  const [vcOrg, setVcOrg] = useState('Şirket A.Ş.');
  const [vcPhone, setVcPhone] = useState('+90 555 000 00 00');
  const [vcEmail, setVcEmail] = useState('ahmet@ornek.com');

  const [fgColor, setFgColor] = useState('#0f172a');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [pngUrl, setPngUrl] = useState<string>('');
  const [svgStr, setSvgStr] = useState<string>('');

  const payload =
    qrType === 'text'
      ? textVal || ' '
      : qrType === 'wifi'
      ? `WIFI:T:${wifiEnc};S:${wifiSsid};P:${wifiPass};;`
      : `BEGIN:VCARD\nVERSION:3.0\nFN:${vcName}\nORG:${vcOrg}\nTEL:${vcPhone}\nEMAIL:${vcEmail}\nEND:VCARD`;

  useEffect(() => {
    QRCode.toDataURL(payload, {
      width: 600,
      margin: 2,
      color: { dark: fgColor, light: bgColor },
      errorCorrectionLevel: 'M',
    })
      .then(setPngUrl)
      .catch(() => {});

    QRCode.toString(payload, {
      type: 'svg',
      margin: 2,
      color: { dark: fgColor, light: bgColor },
      errorCorrectionLevel: 'M',
    })
      .then(setSvgStr)
      .catch(() => {});
  }, [payload, fgColor, bgColor]);

  const downloadPng = () => {
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `qr-kod-${qrType}.png`;
    a.click();
  };

  return (
    <div className="grid gap-6 md:grid-cols-12">
      <div className="space-y-4 md:col-span-7">
        <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-800/60">
          {[
            { id: 'text' as QrType, label: 'Link / Metin / IBAN' },
            { id: 'wifi' as QrType, label: 'Wi-Fi Giriş' },
            { id: 'vcard' as QrType, label: 'vCard Kartvizit' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setQrType(t.id)}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                qrType === t.id
                  ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-900 dark:text-indigo-400'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {qrType === 'text' && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              URL, Metin veya IBAN
            </label>
            <textarea
              rows={4}
              value={textVal}
              onChange={(e) => setTextVal(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        )}

        {qrType === 'wifi' && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Ağ Adı (SSID)</label>
              <input
                type="text"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Şifre</label>
              <input
                type="text"
                value={wifiPass}
                onChange={(e) => setWifiPass(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Şifreleme</label>
              <select
                value={wifiEnc}
                onChange={(e) => setWifiEnc(e.target.value as typeof wifiEnc)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="WPA">WPA / WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Şifresiz</option>
              </select>
            </div>
          </div>
        )}

        {qrType === 'vcard' && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Ad Soyad</label>
              <input
                type="text"
                value={vcName}
                onChange={(e) => setVcName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Şirket</label>
              <input
                type="text"
                value={vcOrg}
                onChange={(e) => setVcOrg(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Telefon</label>
              <input
                type="text"
                value={vcPhone}
                onChange={(e) => setVcPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">E-Posta</label>
              <input
                type="email"
                value={vcEmail}
                onChange={(e) => setVcEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 pt-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
              QR Rengi
            </label>
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="h-10 w-full cursor-pointer rounded-xl border border-slate-300 p-1"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
              Arka Plan Rengi
            </label>
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="h-10 w-full cursor-pointer rounded-xl border border-slate-300 p-1"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 md:col-span-5 dark:border-slate-800 dark:bg-slate-950">
        {pngUrl && (
          <img
            src={pngUrl}
            alt="QR Kod"
            className="h-56 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
          />
        )}
        <div className="flex gap-2">
          <button
            onClick={downloadPng}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Download className="h-4 w-4" /> PNG İndir (HD)
          </button>
          <button
            onClick={() => downloadText(svgStr, `qr-kod-${qrType}.svg`, 'image/svg+xml')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Download className="h-4 w-4" /> Vektör SVG
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import QRCode from 'react-qr-code';

function QRgenerator({ value }) {
  if (!value) return null;

  const data = JSON.parse(value);
  console.log(value);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '20px' }}>
      <h2>Your QR Code for {data.subject} Class</h2>
      <QRCode value={data.link} size={270} />
    </div>
  );
}

export default QRgenerator;
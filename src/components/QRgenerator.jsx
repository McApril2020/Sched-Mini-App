import React from 'react';
import QRCode from 'react-qr-code';

function QRGenerator({ value }) {
    if (!value) return null;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '20px' }}>
            <h2>Scan this QR to mark attendance</h2>
            <QRCode value={value} size={270} />
        </div>
    );
}

export default QRGenerator;
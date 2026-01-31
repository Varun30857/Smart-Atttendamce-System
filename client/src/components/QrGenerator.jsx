import QRCode from "react-qr-code";

const QrGenerator = ({ value }) => {
    return (
        <div style={{ background: 'white', padding: '16px', borderRadius: '12px', width: 'fit-content', margin: '0 auto' }}>
            <QRCode value={value} size={256} />
        </div>
    );
};

export default QrGenerator;

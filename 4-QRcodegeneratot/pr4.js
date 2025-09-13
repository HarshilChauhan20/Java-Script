// Correctly select the div with the ID 'qr-code'
const qrCodeContainer = document.getElementById('qr-code');
const qrInput = document.getElementById('qr-input');
const generateBtn = document.getElementById('generate-btn');

// Initialize the QRCode object with the correct container
let qrcode = new QRCode(qrCodeContainer, {
    width: 250,
    height: 250,
    colorDark: "#374854", // Match the primary color
    colorLight: "#D6E6F2", // Match the background color
    correctLevel: QRCode.CorrectLevel.H
});

// Function to generate the QR code
function generateQr() {
    const text = qrInput.value.trim();

    if (text) {
        // Clear the old QR code before making a new one
        qrcode.clear(); 
        qrcode.makeCode(text);
        // Add the 'visible' class to trigger the CSS animation
        qrCodeContainer.classList.add('visible');
    } else {
        alert("Input field cannot be blank!");
        qrCodeContainer.classList.remove('visible');
        qrcode.clear();
    }
}

// Add event listener to the button
generateBtn.addEventListener('click', generateQr);

// Optional: Also generate when 'Enter' is pressed in the input field
qrInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        generateQr();
    }
});
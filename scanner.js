
const tg = window.Telegram.WebApp;
tg.ready();
tg.expand();

let scanner;
let result = "";
let running = false;

const startButton = document.getElementById("start");
const textElement = document.getElementById("qr-text");

startButton.addEventListener("click", async () => {
    if (running) return;

    scanner = new Html5Qrcode("reader");

    try {
        await scanner.start(
            { facingMode: "environment" },
            {
                fps: 15,
                qrbox: {
                    width: 250,
                    height: 250
                }
            },
            async (decodedText) => {
                if (result) return;

                result = decodedText;
                textElement.textContent = result;

                await scanner.stop();
                running = false;

                startButton.textContent = "🔄 Сканировать снова";
                tg.HapticFeedback.notificationOccurred("success");
            },
            () => {}
        );

        running = true;
        startButton.textContent = "Камера работает";

    } catch (error) {
        alert("Не удалось открыть камеру: " + error);
    }
});

startButton.addEventListener("click", async () => {
    if (result && !running) {
        result = "";
        textElement.textContent = "Наведите камеру на QR-код";
        startButton.textContent = "📷 Включить камеру";
    }
});

document.getElementById("copy").onclick = async () => {
    if (!result) return;

    await navigator.clipboard.writeText(result);
    alert("Скопировано!");
};

document.getElementById("send").onclick = () => {
    if (!result) return;

    tg.sendData(JSON.stringify({
        result: result
    }));
};

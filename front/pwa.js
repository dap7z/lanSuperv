(function () {
    const installBtn = document.getElementById('pwaInstallBtn');
    let deferredPrompt = null;

    function isStandalone() {
        return window.matchMedia('(display-mode: standalone)').matches
            || window.navigator.standalone === true;
    }

    function isIos() {
        return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    }

    function showInstallButton() {
        if (installBtn && !isStandalone()) {
            installBtn.classList.remove('hidden');
        }
    }

    function hideInstallButton() {
        if (installBtn) {
            installBtn.classList.add('hidden');
        }
    }

    if ('serviceWorker' in navigator) {
        window.addEventListener('load', function () {
            navigator.serviceWorker.register('/sw.js').catch(function (error) {
                console.error('[PWA] Service worker registration failed:', error);
            });
        });
    }

    if (isStandalone()) {
        hideInstallButton();
        return;
    }

    window.addEventListener('beforeinstallprompt', function (event) {
        event.preventDefault();
        deferredPrompt = event;
        showInstallButton();
    });

    window.addEventListener('appinstalled', function () {
        deferredPrompt = null;
        hideInstallButton();
    });

    if (isIos()) {
        showInstallButton();
    }

    if (installBtn) {
        installBtn.addEventListener('click', function () {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                deferredPrompt.userChoice.finally(function () {
                    deferredPrompt = null;
                    hideInstallButton();
                });
                return;
            }
            if (isIos()) {
                window.alert("Pour installer Lan Superv : touchez Partager, puis « Sur l'écran d'accueil ».");
            }
        });
    }
})();

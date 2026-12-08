(function () {
    const measurementId = "G-T8YP540Y26";
    const dataLayer = window.dataLayer = window.dataLayer || [];

    window.gtag = function () {
        dataLayer.push(arguments);
    };

    window.gtag("js", new Date());
    window.gtag("config", measurementId);

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);
})();
